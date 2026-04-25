import React,{useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {useAuth} from '../context/AuthContext'
import {firestoreOps} from '../hooks/useFirestore'
import {useGemini} from '../hooks/useGemini'
import {SKILL_OPTIONS,LANGUAGE_OPTIONS} from '../utils'
import SkillChip from '../components/common/SkillChip'
import ProgressBar from '../components/common/ProgressBar'
import toast from 'react-hot-toast'

const DAYS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const TIMES=['8am','10am','12pm','2pm','4pm','6pm','8pm']

export default function Onboarding() {
  const {user} = useAuth()
  const navigate = useNavigate()
  const {extractSkills,loading:aiLoading} = useGemini()
  const [step,setStep]=useState(1)
  const [bio,setBio]=useState('')
  const [form,setForm]=useState({
    displayName:user?.displayName||'',city:'',phone:'',
    skills:[],languages:['Tamil','English'],
    availability:{},
  })

  const toggleSkill=(s)=>{
    setForm(f=>({...f,skills:f.skills.includes(s)?f.skills.filter(x=>x!==s):[...f.skills,s]}))
  }
  const toggleLang=(l)=>{
    setForm(f=>({...f,languages:f.languages.includes(l)?f.languages.filter(x=>x!==l):[...f.languages,l]}))
  }
  const toggleSlot=(day,time)=>{
    const key=`${day}_${time}`
    setForm(f=>({...f,availability:{...f.availability,[key]:!f.availability[key]}}))
  }

  const handleAIExtract=async()=>{
    if(!bio.trim())return
    toast.loading('Extracting skills with Gemini...',{id:'extract'})
    try {
      const result=await extractSkills(bio)
      const newSkills=result.skills.filter(s=>SKILL_OPTIONS.some(o=>o.toLowerCase().includes(s.toLowerCase())))
      setForm(f=>({...f,skills:[...new Set([...f.skills,...newSkills])]}))
      if(newSkills.length===0){
        toast('No matching skills found. Try adding keywords like "first aid", "data entry", "teaching", or "driving".',{id:'extract',icon:'ℹ️'})
        return
      }
      const mode=result.source==='fallback'?' (offline fallback)':''
      toast.success(`Extracted ${newSkills.length} skills${mode}!`,{id:'extract'})
    } catch (e) {
      toast.error(e?.message||'AI extraction failed',{id:'extract'})
    }
  }

  const handleSubmit=async()=>{
    if(!user){
      toast.error('User data unavailable.',{id:'profile'})
      navigate('/volunteer')
      return
    }
    toast.loading('Creating your profile...',{id:'profile'})
    try {
      await firestoreOps.set('volunteers',user.uid,{
        uid:user.uid,
        displayName:form.displayName,
        email:user.email,
        city:form.city,
        phone:form.phone,
        skills:form.skills,
        languages:form.languages,
        availability:form.availability,
        reliabilityScore:100,
        totalHours:0,
        completedEvents:0,
        noShowCount:0,
        photoURL:user.photoURL||'',
        createdAt:new Date(),
      })
      toast.success('Profile created!',{id:'profile'})
      navigate('/volunteer')
    } catch(e) {
      toast.error('Failed to save profile',{id:'profile'})
    }
  }

  const steps=[{n:1,l:'Basic Info'},{n:2,l:'Skills'},{n:3,l:'Availability'},{n:4,l:'Done'}]

  return (
    <div className="min-h-screen bg-[#0a0f1e] flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-lg">
        {/* Steps */}
        <div className="flex justify-center gap-2 mb-8">
          {steps.map(s=>(
            <div key={s.n} className="flex items-center gap-2">
              <div className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold transition-all ${step>s.n?'bg-[#22d3a5] text-white':step===s.n?'bg-gradient-to-r from-[#4f8ef7] to-[#7c6af7] text-white':'bg-[#141d35] text-[#5a6785] border border-white/07'}`}>
                {step>s.n?'✓':s.n}
              </div>
              <span className={`text-xs hidden sm:block ${step===s.n?'text-[#e8edf8]':'text-[#5a6785]'}`}>{s.l}</span>
              {s.n<4&&<div className="w-8 h-px bg-white/07"/>}
            </div>
          ))}
        </div>

        <div className="bg-[#161f38] border border-white/07 rounded-2xl p-8">
          {/* Step 1 */}
          {step===1&&(
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-300 border border-blue-500/25 mb-4">Step 1 of 4 · Basic Info</div>
              <h2 className="font-head text-2xl font-extrabold mb-2">Create your volunteer profile 🌟</h2>
              <p className="text-[#8b97b8] text-sm mb-6">We'll use this to match you to perfect opportunities.</p>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-xs text-[#8b97b8] mb-1.5">Full Name</label>
                  <input value={form.displayName} onChange={e=>setForm({...form,displayName:e.target.value})} placeholder="Your name"/>
                </div>
                <div>
                  <label className="block text-xs text-[#8b97b8] mb-1.5">City</label>
                  <input value={form.city} onChange={e=>setForm({...form,city:e.target.value})} placeholder="Coimbatore"/>
                </div>
              </div>
              <div className="mb-6">
                <label className="block text-xs text-[#8b97b8] mb-1.5">Phone (optional)</label>
                <input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="+91 98765 43210"/>
              </div>
              <div className="mb-6">
                <label className="block text-xs text-[#8b97b8] mb-1.5">Languages</label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {LANGUAGE_OPTIONS.map(l=>(
                    <span key={l} onClick={()=>toggleLang(l)}
                      className={`px-3 py-1.5 rounded-full text-xs cursor-pointer transition-all ${form.languages.includes(l)?'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400':'bg-[#1a2540] border border-white/07 text-[#8b97b8] hover:border-white/15'}`}>
                      {l}
                    </span>
                  ))}
                </div>
              </div>
              <button onClick={()=>setStep(2)} disabled={!form.displayName||!form.city}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#4f8ef7] to-[#7c6af7] text-white font-semibold hover:-translate-y-0.5 transition-all disabled:opacity-50">
                Continue →
              </button>
            </div>
          )}

          {/* Step 2 */}
          {step===2&&(
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-300 border border-blue-500/25 mb-4">Step 2 of 4 · Skills</div>
              <h2 className="font-head text-2xl font-extrabold mb-2">What are you good at? 💡</h2>
              <p className="text-[#8b97b8] text-sm mb-5">Select skills or let AI extract them from your bio.</p>
              <div className="flex flex-wrap gap-2 mb-5">
                {SKILL_OPTIONS.map(s=>(
                  <SkillChip key={s} skill={s} selected={form.skills.includes(s)} onToggle={()=>toggleSkill(s)}/>
                ))}
              </div>
              <div className="bg-[#141d35] rounded-xl p-4 border border-white/07">
                <label className="block text-xs text-[#8b97b8] mb-2">✦ AI Skill Extractor — paste your bio/resume</label>
                <textarea value={bio} onChange={e=>setBio(e.target.value)} rows={3} placeholder="I'm a nursing student with first aid training, fluent in Tamil and English..." className="resize-none mb-3"/>
                <button onClick={handleAIExtract} disabled={!bio.trim()||aiLoading}
                  className="px-4 py-2 rounded-lg bg-violet-500/15 border border-violet-500/30 text-violet-300 text-sm hover:bg-violet-500/25 transition-colors disabled:opacity-50">
                  {aiLoading?'Extracting...':'✦ Extract Skills with Gemini'}
                </button>
              </div>
              <div className="flex gap-3 mt-5">
                <button onClick={()=>setStep(1)} className="px-5 py-2.5 rounded-xl bg-[#1a2540] border border-white/07 text-[#8b97b8] hover:text-white text-sm transition-colors">← Back</button>
                <button onClick={()=>setStep(3)} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#4f8ef7] to-[#7c6af7] text-white font-semibold hover:-translate-y-0.5 transition-all">Continue →</button>
              </div>
            </div>
          )}

          {/* Step 3 */}
          {step===3&&(
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-300 border border-blue-500/25 mb-4">Step 3 of 4 · Availability</div>
              <h2 className="font-head text-2xl font-extrabold mb-2">When are you free? 📅</h2>
              <p className="text-[#8b97b8] text-sm mb-5">Tap time slots to mark your typical weekly availability.</p>
              <div className="overflow-x-auto">
                <div className="grid mb-1" style={{gridTemplateColumns:`48px repeat(7,1fr)`,gap:'4px'}}>
                  <div/>
                  {DAYS.map(d=><div key={d} className="text-center text-xs text-[#5a6785] font-medium">{d}</div>)}
                </div>
                {TIMES.map(time=>(
                  <div key={time} className="grid mb-1" style={{gridTemplateColumns:`48px repeat(7,1fr)`,gap:'4px'}}>
                    <div className="text-xs text-[#5a6785] flex items-center">{time}</div>
                    {DAYS.map(day=>{
                      const on=form.availability[`${day}_${time}`]
                      return (
                        <div key={day} onClick={()=>toggleSlot(day,time)}
                          className={`h-8 rounded-md cursor-pointer transition-all ${on?'bg-blue-500/25 border border-blue-500/40':'bg-[#141d35] border border-white/07 hover:border-white/15'}`}/>
                      )
                    })}
                  </div>
                ))}
              </div>
              <div className="flex gap-3 mt-5">
                <button onClick={()=>setStep(2)} className="px-5 py-2.5 rounded-xl bg-[#1a2540] border border-white/07 text-[#8b97b8] hover:text-white text-sm transition-colors">← Back</button>
                <button onClick={()=>setStep(4)} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#4f8ef7] to-[#7c6af7] text-white font-semibold hover:-translate-y-0.5 transition-all">Continue →</button>
              </div>
            </div>
          )}

          {/* Step 4 */}
          {step===4&&(
            <div className="text-center py-4">
              <div className="text-6xl mb-5" style={{animation:'float 3s ease-in-out infinite'}}>🎉</div>
              <h2 className="font-head text-2xl font-extrabold mb-2">You're all set, {form.displayName}!</h2>
              <p className="text-[#8b97b8] text-sm mb-6">Your AI-powered profile is ready. We found open events near {form.city}.</p>
              <div className="bg-[#141d35] rounded-xl p-4 mb-6 text-left space-y-2">
                <div className="flex justify-between text-sm"><span className="text-[#8b97b8]">Skills selected</span><span className="text-[#22d3a5] font-medium">{form.skills.length}</span></div>
                <div className="flex justify-between text-sm"><span className="text-[#8b97b8]">Languages</span><span className="text-[#e8edf8]">{form.languages.join(', ')}</span></div>
                <div className="flex justify-between text-sm"><span className="text-[#8b97b8]">Profile readiness</span><span className="text-[#4f8ef7] font-medium">{Math.min(100,60+form.skills.length*3)}%</span></div>
              </div>
              <ProgressBar value={Math.min(100,60+form.skills.length*3)} color="green"/>
              <button onClick={handleSubmit}
                className="mt-6 w-full py-3.5 rounded-xl bg-gradient-to-r from-[#4f8ef7] to-[#7c6af7] text-white font-semibold text-base hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-500/30 transition-all">
                Go to Dashboard →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
