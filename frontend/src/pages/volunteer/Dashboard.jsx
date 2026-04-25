import React,{useState} from 'react'
import {Routes,Route} from 'react-router-dom'
import PageLayout from '../../components/layout/PageLayout'
import StatCard from '../../components/common/StatCard'
import Card from '../../components/common/Card'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import ScoreRing from '../../components/common/ScoreRing'
import ProgressBar from '../../components/common/ProgressBar'
import SkillChip from '../../components/common/SkillChip'
import ExplanationBox from '../../components/ai/ExplanationBox'
import AiBadge from '../../components/ai/AiBadge'
import {useAuth} from '../../context/AuthContext'
import {useNotifications} from '../../context/NotificationContext'
import {matchingService} from '../../services/matchingService'
import {useTranslation} from 'react-i18next'
import toast from 'react-hot-toast'
import {timeAgo,statusVariant,SKILL_OPTIONS} from '../../utils'
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer,LineChart,Line,PieChart,Pie,Cell} from 'recharts'

// --- Sample data (replaced by real Firestore in production) ---
const SAMPLE_ASSIGNMENTS=[
  {id:'a1',eventName:'Blood Donation Camp',taskName:'First Aid Station',date:'Jul 15, 2025',time:'9AM–5PM',location:'PSG Arts College',score:94,status:'pending',explanation:'<strong>Priya</strong> was matched because she has <strong>First Aid + Nursing</strong> qualifications, speaks Tamil as required, is 1.8km from venue, and has 94% reliability score.',risk:'low'},
  {id:'a2',eventName:'Tree Planting Drive',taskName:'Data Entry Volunteer',date:'Jul 20, 2025',time:'7AM–12PM',location:'Ukkadam Lake',score:78,status:'pending',explanation:'<strong>Priya\'s</strong> data entry skills match well. 4km from venue. Morning availability aligns. Slight score reduction as Tamil preferred but English acceptable.',risk:'low'},
  {id:'a3',eventName:'Food Distribution',taskName:'Logistics Coordinator',date:'Jun 12, 2025',time:'8AM–2PM',location:'Gandhipuram',score:88,status:'completed',explanation:'Completed successfully.',risk:'low'},
]
const SAMPLE_EVENTS=[
  {id:'e1',title:'Blood Donation Camp',org:'Coimbatore Blood Trust',date:'Jul 15',icon:'🩸',color:'#4f8ef7',score:94,filled:24,total:30,skills:['First Aid','Tamil'],status:'recruiting'},
  {id:'e2',title:'Tree Planting Drive',org:'Green Coimbatore NGO',date:'Jul 20',icon:'🌳',color:'#22d3a5',score:78,filled:38,total:50,skills:['Environmental'],status:'recruiting'},
  {id:'e3',title:'College Outreach',org:'Anna University Chapter',date:'Aug 2',icon:'📚',color:'#f5a623',score:65,filled:12,total:20,skills:['Teaching'],status:'draft'},
  {id:'e4',title:'Medical Camp',org:'Health For All',date:'Aug 15',icon:'🏥',color:'#7c6af7',score:91,filled:8,total:15,skills:['Nursing','First Aid'],status:'recruiting'},
]
const CHART_DATA=[{name:'W1',hours:3},{name:'W2',hours:7},{name:'W3',hours:2},{name:'W4',hours:5},{name:'W5',hours:8},{name:'W6',hours:4},{name:'W7',hours:6}]
const NOTIF_SAMPLE=[
  {id:'n1',type:'assignment',title:'New Assignment: Blood Donation Camp',body:'You\'ve been matched to First Aid Station. Match score: 94%. Please respond.',createdAt:new Date(Date.now()-7200000),read:false},
  {id:'n2',type:'reminder',title:'Event Reminder: Tree Planting Drive',body:'Your confirmed event starts in 3 days. Check-in opens at 6:45 AM.',createdAt:new Date(Date.now()-18000000),read:false},
  {id:'n3',type:'achievement',title:'Badge Unlocked: 5-Star Volunteer!',body:'You\'ve completed 8 events with zero no-shows.',createdAt:new Date(Date.now()-86400000),read:true},
  {id:'n4',type:'crisis',title:'🚨 Backup Volunteer Needed',body:'Food Distribution on Aug 10 urgently needs backups. Your skills match.',createdAt:new Date(Date.now()-172800000),read:true},
]

// Sub-pages
function VolHome({profile}) {
  const {t}=useTranslation()
  const name=profile?.displayName?.split(' ')[0]||'Volunteer'
  const pending=SAMPLE_ASSIGNMENTS.filter(a=>a.status==='pending')

  const handleAccept=async(id)=>{
    await matchingService.updateAssignmentStatus(id,'confirmed')
    toast.success('Assignment accepted! Check-in details sent.')
  }
  const handleDecline=(id)=>toast('Assignment declined.',{icon:'ℹ️'})

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-5">
        <StatCard icon="📅" value="3" label={t('volunteer.upcoming_events')} change="2 new this week" color="blue"/>
        <StatCard icon="⏱️" value="34h" label={t('volunteer.total_hours')} change="+7 this month" color="green"/>
        <StatCard icon="✅" value="8" label={t('volunteer.events_completed')} change="100% completion" color="amber"/>
        <StatCard icon="⭐" value="94" label={t('volunteer.reliability_score')} change="Top 5%" color="purple"/>
      </div>

      {pending.length>0&&(
        <div className="bg-gradient-to-r from-blue-500/10 to-violet-500/08 border border-violet-500/20 rounded-2xl p-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-3xl">🎯</span>
            <div>
              <div className="font-semibold text-base">{pending.length} pending assignment{pending.length>1?'s':''} waiting for your response</div>
              <div className="text-sm text-[#8b97b8] mt-0.5">Blood Donation Camp needs your response by tomorrow</div>
            </div>
          </div>
          <Button onClick={()=>{}}>Review Now →</Button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-5">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-5">
            <div><div className="font-head font-bold text-base">Upcoming Events</div><div className="text-xs text-[#8b97b8] mt-0.5">Near {profile?.city||'you'}</div></div>
            <Button variant="ghost" size="sm">View All</Button>
          </div>
          <div className="space-y-3">
            {SAMPLE_EVENTS.slice(0,3).map(ev=>(
              <div key={ev.id} className="flex items-center gap-3 p-3 rounded-xl bg-[#141d35] border border-white/07 hover:border-white/12 transition-colors cursor-pointer">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{background:`${ev.color}20`}}>{ev.icon}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">{ev.title}</div>
                  <div className="text-xs text-[#5a6785] mt-0.5">{ev.date} · {ev.org}</div>
                  <div className="flex gap-1.5 mt-1.5 flex-wrap">
                    {ev.skills.map(s=><Badge key={s} variant="blue" className="text-[10px] py-0.5 px-2">{s}</Badge>)}
                  </div>
                </div>
                <ScoreRing score={ev.score} size={44}/>
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="font-head font-bold text-base">My Skills</div>
              <Button variant="ghost" size="sm">Edit</Button>
            </div>
            <div className="flex flex-wrap gap-2 mb-4">
              {(profile?.skills||['🩺 First Aid','💻 Data Entry','🗣️ Public Speaking','🏥 Nursing']).slice(0,6).map(s=>(
                <SkillChip key={s} skill={s} selected/>
              ))}
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-[#8b97b8]"><span>Profile Completeness</span><span className="text-[#22d3a5]">94%</span></div>
              <ProgressBar value={94} color="green"/>
            </div>
          </Card>
          <Card className="p-6">
            <div className="font-head font-bold text-base mb-4">Activity (Weekly Hours)</div>
            <ResponsiveContainer width="100%" height={110}>
              <BarChart data={CHART_DATA} margin={{top:0,right:0,bottom:0,left:-30}}>
                <XAxis dataKey="name" tick={{fill:'#5a6785',fontSize:11}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fill:'#5a6785',fontSize:10}} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={{background:'#1a2540',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'10px',color:'#e8edf8',fontSize:13}}/>
                <Bar dataKey="hours" fill="url(#barGrad)" radius={[4,4,0,0]}/>
                <defs><linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4f8ef7"/><stop offset="100%" stopColor="#7c6af7"/></linearGradient></defs>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </div>

      {/* AI Promo */}
      <Card className="p-6 border-violet-500/20" style={{background:'linear-gradient(135deg,rgba(79,142,247,0.06),rgba(124,106,247,0.06))'}}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-4xl" style={{animation:'float 3s ease-in-out infinite'}}>🤖</div>
            <div>
              <AiBadge label="Powered by Gemini 1.5 Pro" className="mb-2"/>
              <div className="font-head font-bold text-base">Ask your AI volunteer assistant</div>
              <div className="text-sm text-[#8b97b8] mt-1">Type in Tamil or English — "என் assignment என்ன?" or "What events are near me?"</div>
            </div>
          </div>
          <Button>Open Chat →</Button>
        </div>
      </Card>

      {/* Pending assignments */}
      {pending.length>0&&(
        <div>
          <h3 className="font-head font-bold text-base mb-4">Pending Assignments</h3>
          <div className="space-y-4">
            {pending.map(a=>(
              <Card key={a.id} className="p-5 border-blue-500/20">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <AiBadge label={`AI Matched · ${a.score}% fit`} className="mb-2"/>
                    <div className="font-head font-bold text-lg">{a.taskName}</div>
                    <div className="text-sm text-[#8b97b8] mt-1">📅 {a.date} · {a.time} · 📍 {a.location}</div>
                  </div>
                  <ScoreRing score={a.score} size={60}/>
                </div>
                <ExplanationBox explanation={a.explanation} risk={a.risk}/>
                <div className="flex gap-3 mt-4">
                  <Button className="flex-1 justify-center" onClick={()=>handleAccept(a.id)}>✓ Accept Assignment</Button>
                  <Button variant="danger" className="flex-1 justify-center" onClick={()=>handleDecline(a.id)}>✕ Decline</Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function VolAssignments() {
  const [tab,setTab]=useState('pending')
  const filtered=SAMPLE_ASSIGNMENTS.filter(a=>tab==='pending'?a.status==='pending':tab==='completed'?a.status==='completed':a.status==='confirmed')
  return (
    <div>
      <div className="flex bg-[#141d35] p-1 rounded-xl gap-1 mb-6 w-fit">
        {['pending','confirmed','completed'].map(t=>(
          <button key={t} onClick={()=>setTab(t)}
            className={`px-5 py-2 rounded-[10px] text-sm font-medium capitalize transition-all ${tab===t?'bg-[#161f38] text-[#e8edf8] shadow':'text-[#8b97b8] hover:text-white'}`}>
            {t} ({SAMPLE_ASSIGNMENTS.filter(a=>a.status===t).length})
          </button>
        ))}
      </div>
      {filtered.length===0
        ?<div className="text-center py-16 text-[#8b97b8]"><div className="text-4xl mb-3">📋</div>No {tab} assignments</div>
        :<div className="space-y-4">
          {filtered.map(a=>(
            <Card key={a.id} className={`p-5 ${a.status==='pending'?'border-blue-500/20':a.status==='completed'?'border-emerald-500/20':'border-white/07'}`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <AiBadge label={`${a.score}% match`} className="mb-2"/>
                  <div className="font-head font-bold text-lg">{a.taskName}</div>
                  <div className="text-sm text-[#8b97b8] mt-1">{a.eventName} · {a.date}</div>
                  <div className="text-xs text-[#5a6785] mt-0.5">📍 {a.location}</div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <ScoreRing score={a.score} size={52}/>
                  <Badge variant={statusVariant(a.status)}>{a.status}</Badge>
                </div>
              </div>
              <ExplanationBox explanation={a.explanation} risk={a.risk}/>
              {a.status==='pending'&&(
                <div className="flex gap-3 mt-4">
                  <Button className="flex-1 justify-center" onClick={()=>toast.success('Accepted!')}>✓ Accept</Button>
                  <Button variant="danger" className="flex-1 justify-center" onClick={()=>toast('Declined',{icon:'ℹ️'})}>✕ Decline</Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      }
    </div>
  )
}

function VolEvents() {
  return (
    <div>
      <div className="flex gap-3 mb-6">
        <input placeholder="🔍 Search events..." className="max-w-xs"/>
        <select className="max-w-xs"><option>All Skills</option><option>First Aid</option><option>Teaching</option></select>
      </div>
      <div className="grid grid-cols-3 gap-5">
        {SAMPLE_EVENTS.map(ev=>(
          <Card key={ev.id} hover className="p-5" onClick={()=>toast(`Opening ${ev.title}...`)}>
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{background:`${ev.color}20`}}>{ev.icon}</div>
              <ScoreRing score={ev.score} size={44}/>
            </div>
            <div className="font-head font-bold text-base mb-1">{ev.title}</div>
            <div className="text-xs text-[#8b97b8] mb-3">{ev.org}</div>
            <div className="text-sm text-[#8b97b8] mb-1">📅 {ev.date}</div>
            <ProgressBar value={ev.filled} max={ev.total} color="blue" showLabel className="mb-3"/>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {ev.skills.map(s=><Badge key={s} variant="blue" className="text-[10px]">{s}</Badge>)}
            </div>
            <Badge variant={ev.status==='active'?'green':ev.status==='recruiting'?'blue':'gray'}>{ev.status}</Badge>
          </Card>
        ))}
      </div>
    </div>
  )
}

function VolImpact({profile}) {
  const DATA=[{name:'Jan',h:4},{name:'Feb',h:8},{name:'Mar',h:3},{name:'Apr',h:12},{name:'May',h:5},{name:'Jun',h:7}]
  const BADGES=[{icon:'🩺',label:'First Responder',earned:true},{icon:'⭐',label:'5-Star Volunteer',earned:true},{icon:'🌐',label:'Multilingual',earned:true},{icon:'🔥',label:'50h Club',earned:false}]
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-5">
        <StatCard icon="⏱️" value="34h" label="Total Hours" color="green"/>
        <StatCard icon="🩸" value="320" label="People Helped" color="blue"/>
        <StatCard icon="🏆" value="Top 5%" label="Reliability Rank" color="purple"/>
      </div>
      <div className="grid grid-cols-2 gap-5">
        <Card className="p-6">
          <div className="font-head font-bold text-base mb-5">Monthly Hours</div>
          <ResponsiveContainer width="100%" height={150}>
            <LineChart data={DATA}>
              <XAxis dataKey="name" tick={{fill:'#5a6785',fontSize:11}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:'#5a6785',fontSize:10}} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{background:'#1a2540',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'10px',color:'#e8edf8',fontSize:13}}/>
              <Line type="monotone" dataKey="h" stroke="#4f8ef7" strokeWidth={2} dot={{fill:'#4f8ef7',r:3}}/>
            </LineChart>
          </ResponsiveContainer>
        </Card>
        <Card className="p-6">
          <div className="font-head font-bold text-base mb-5">Badges Earned</div>
          <div className="grid grid-cols-2 gap-3">
            {BADGES.map(b=>(
              <div key={b.label} className={`p-4 rounded-xl border text-center transition-all ${b.earned?'bg-[#141d35] border-white/10':'bg-[#0f1628] border-white/05 opacity-40'}`}>
                <div className="text-3xl mb-2">{b.icon}</div>
                <div className="text-xs text-[#8b97b8]">{b.label}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

function VolNotifications() {
  const typeIcon={assignment:'🎯',reminder:'🔔',achievement:'⭐',crisis:'🚨'}
  const typeVariant={assignment:'blue',reminder:'amber',achievement:'green',crisis:'red'}
  return (
    <div className="space-y-3">
      {NOTIF_SAMPLE.map(n=>(
        <div key={n.id} className={`flex items-start gap-4 p-4 rounded-xl border transition-all ${n.read?'bg-[#141d35] border-white/07':'bg-[#161f38] border-blue-500/20'}`}>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${n.read?'bg-[#1a2540]':'bg-blue-500/15'}`}>{typeIcon[n.type]||'🔔'}</div>
          <div className="flex-1 min-w-0">
            <div className={`font-medium text-sm ${n.read?'text-[#8b97b8]':'text-[#e8edf8]'}`}>{n.title}</div>
            <div className="text-xs text-[#5a6785] mt-1">{n.body}</div>
            <div className="text-xs text-[#5a6785] mt-1.5">{timeAgo(n.createdAt)}</div>
          </div>
          <Badge variant={typeVariant[n.type]||'gray'} className="flex-shrink-0">{n.type}</Badge>
        </div>
      ))}
    </div>
  )
}

function VolProfile({profile}) {
  const [skills,setSkills]=useState(profile?.skills||['🩺 First Aid','💻 Data Entry','🏥 Nursing'])
  const [form,setForm]=useState({displayName:profile?.displayName||'',city:profile?.city||''})
  const toggleSkill=(s)=>setSkills(prev=>prev.includes(s)?prev.filter(x=>x!==s):[...prev,s])
  const initials=(form.displayName||profile?.displayName||'Volunteer').split(' ').filter(Boolean).map(part=>part[0]).join('').slice(0,2).toUpperCase()||'VS'
  return (
    <div className="grid grid-cols-2 gap-5">
      <Card className="p-6">
        <div className="font-head font-bold text-base mb-5">Profile Information</div>
        <div className="flex items-center gap-4 mb-6 p-4 bg-[#141d35] rounded-xl">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#4f8ef7] to-[#7c6af7] flex items-center justify-center text-base font-bold text-white">{initials}</div>
          <div>
            <div className="font-semibold">{form.displayName || 'Volunteer'}</div>
            <div className="text-sm text-[#8b97b8]">{profile?.email || 'No email set'}</div>
          </div>
        </div>
        <div className="space-y-4">
          <div><label className="block text-xs text-[#8b97b8] mb-1.5">Full Name</label><input value={form.displayName} onChange={e=>setForm({...form,displayName:e.target.value})}/></div>
          <div><label className="block text-xs text-[#8b97b8] mb-1.5">City</label><input value={form.city} onChange={e=>setForm({...form,city:e.target.value})}/></div>
          <div><label className="block text-xs text-[#8b97b8] mb-1.5">Language</label><select><option>Tamil + English</option><option>English only</option><option>Tamil only</option></select></div>
        </div>
        <Button className="mt-5" size="sm" onClick={()=>toast.success('Profile updated!')}>Save Changes</Button>
      </Card>
      <Card className="p-6">
        <div className="font-head font-bold text-base mb-4">Skills</div>
        <div className="flex flex-wrap gap-2 mb-5">
          {SKILL_OPTIONS.map(s=><SkillChip key={s} skill={s} selected={skills.includes(s)} onToggle={()=>toggleSkill(s)}/>)}
        </div>
        <div className="h-px bg-white/07 my-4"/>
        <div className="font-head font-bold text-sm mb-3">Reliability Score</div>
        <div className="flex items-center gap-4">
          <ScoreRing score={94} size={64}/>
          <div><div className="font-semibold">Excellent Reliability</div><div className="text-xs text-[#8b97b8] mt-1">Based on 8 events · Zero no-shows</div></div>
        </div>
      </Card>
    </div>
  )
}

function VolSettings() {
  const toggles=[
    {label:'Assignment Alerts',desc:'When you\'re matched to a task',on:true},
    {label:'Event Reminders',desc:'24 hours before your event',on:true},
    {label:'Crisis Alerts',desc:'Emergency reallocation requests',on:true},
    {label:'New Events Nearby',desc:'Events within 10km',on:false},
  ]
  return (
    <Card className="p-6 max-w-lg">
      <div className="font-head font-bold text-base mb-5">Notification Settings</div>
      <div className="space-y-4">
        {toggles.map(t=>(
          <div key={t.label} className="flex items-center justify-between">
            <div><div className="font-medium text-sm">{t.label}</div><div className="text-xs text-[#8b97b8] mt-0.5">{t.desc}</div></div>
            <div className={`w-11 h-6 rounded-full relative cursor-pointer transition-colors ${t.on?'bg-[#4f8ef7]':'bg-[#1a2540] border border-white/10'}`}>
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${t.on?'right-1':'left-1'}`}/>
            </div>
          </div>
        ))}
      </div>
      <Button className="mt-6" size="sm" onClick={()=>toast.success('Settings saved!')}>Save Settings</Button>
    </Card>
  )
}

export default function VolunteerDashboard() {
  const {userProfile,user} = useAuth()
  const {t} = useTranslation()
  return (
    <Routes>
      <Route path="/" element={<PageLayout title={t('nav.dashboard')} subtitle={`${t('volunteer.welcome')}, ${userProfile?.displayName?.split(' ')[0]||user?.displayName?.split(' ')[0]||'Volunteer'}! 👋`}><VolHome profile={userProfile}/></PageLayout>} />
      <Route path="/assignments" element={<PageLayout title={t('nav.assignments')}><VolAssignments/></PageLayout>} />
      <Route path="/events" element={<PageLayout title={t('nav.events')}><VolEvents/></PageLayout>} />
      <Route path="/impact" element={<PageLayout title={t('nav.impact')}><VolImpact profile={userProfile}/></PageLayout>} />
      <Route path="/notifications" element={<PageLayout title={t('nav.notifications')}><VolNotifications/></PageLayout>} />
      <Route path="/profile" element={<PageLayout title={t('nav.profile')}><VolProfile profile={userProfile}/></PageLayout>} />
      <Route path="/settings" element={<PageLayout title={t('nav.settings')}><VolSettings/></PageLayout>} />
    </Routes>
  )
}
