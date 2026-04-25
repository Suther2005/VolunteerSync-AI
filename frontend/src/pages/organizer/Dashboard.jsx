import React,{useState} from 'react'
import {Routes,Route,useNavigate} from 'react-router-dom'
import PageLayout from '../../components/layout/PageLayout'
import StatCard from '../../components/common/StatCard'
import Card from '../../components/common/Card'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import Modal from '../../components/common/Modal'
import ScoreRing from '../../components/common/ScoreRing'
import ProgressBar from '../../components/common/ProgressBar'
import ExplanationBox from '../../components/ai/ExplanationBox'
import AiBadge from '../../components/ai/AiBadge'
import {useAuth} from '../../context/AuthContext'
import {useGemini} from '../../hooks/useGemini'
import {eventService} from '../../services/eventService'
import {notificationService} from '../../services/notificationService'
import {SKILL_OPTIONS,EVENT_CATEGORIES,timeAgo,statusVariant} from '../../utils'
import {useTranslation} from 'react-i18next'
import toast from 'react-hot-toast'
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer,PieChart,Pie,Cell,LineChart,Line} from 'recharts'

/* ── Sample data (swap for real Firestore in production) ── */
const EVENTS=[
  {id:'e1',title:'Blood Donation Camp',date:'Jul 15',location:'PSG Arts College',icon:'🩸',color:'#4f8ef7',filled:24,total:30,status:'recruiting',tasks:4},
  {id:'e2',title:'Tree Planting Drive',date:'Jul 20',location:'Ukkadam Lake',icon:'🌳',color:'#22d3a5',filled:38,total:50,status:'recruiting',tasks:3},
  {id:'e3',title:'College Outreach',date:'Aug 2',location:'Anna University',icon:'📚',color:'#f5a623',filled:12,total:20,status:'draft',tasks:2},
  {id:'e4',title:'Food Distribution',date:'Aug 10',location:'Gandhipuram',icon:'🍱',color:'#7c6af7',filled:40,total:40,status:'active',tasks:5},
]
const MATCHES=[
  {id:'m1',name:'Priya Krishnamurthy',initials:'PK',task:'First Aid Station',time:'9AM–5PM',score:94,risk:'low',skills:['🩺 First Aid','🏥 Nursing'],lang:'Tamil ✓',explanation:'<strong>Priya</strong> has First Aid + Nursing qualifications matching all requirements. Tamil speaker. 1.8km from venue. 94% reliability. Recommended rank: #1',status:'pending'},
  {id:'m2',name:'Arun Kumar',initials:'AK',task:'Registration Desk',time:'9AM–1PM',score:82,risk:'low',skills:['💻 Data Entry','🗣️ Communication'],lang:'',explanation:'<strong>Arun\'s</strong> data entry and communication skills match registration needs. 2.3km away. Available morning shift. No prior no-shows in 6 events.',status:'pending'},
  {id:'m3',name:'Siva Murugan',initials:'SM',task:'Donor Support',time:'1PM–5PM',score:67,risk:'high',skills:['🤝 Counselling'],lang:'Tamil ✓',explanation:'⚠️ <strong>Siva</strong> has 1 previous no-show (Mar 2025). Skills match but reliability score is 67/100. <strong>Recommendation:</strong> Approve with a backup volunteer assigned to same slot.',status:'pending'},
  {id:'m4',name:'Meena Rajan',initials:'MR',task:'Data Entry',time:'9AM–5PM',score:88,risk:'low',skills:['💻 Data Entry','📊 Analysis'],lang:'',explanation:'<strong>Meena</strong> is an excellent fit for data entry. All-day availability. 3km from venue. Zero no-shows in 11 events.',status:'approved'},
]
const ATTENDANCE=[
  {name:'Priya K.',task:'First Aid',status:'in',time:'9:07 AM'},
  {name:'Arun K.',task:'Registration',status:'in',time:'9:12 AM'},
  {name:'Rema S.',task:'First Aid',status:'in',time:'9:03 AM'},
  {name:'Siva M.',task:'Donor Support',status:'absent',time:'—'},
  {name:'Meena R.',task:'Data Entry',status:'pending',time:'En route'},
  {name:'Kavya T.',task:'Registration',status:'in',time:'9:22 AM'},
]
const ACTIVITY=[
  {icon:'✅',bg:'bg-emerald-500/12',text:'Priya K. accepted First Aid Station assignment',time:'10 min ago'},
  {icon:'🧠',bg:'bg-blue-500/15',text:'AI matching completed for Blood Donation Camp — 12 matches generated',time:'1 hr ago'},
  {icon:'⚠️',bg:'bg-amber-500/12',text:'No-show risk flagged for Siva M. — Donor Support task',time:'3 hr ago'},
  {icon:'🎉',bg:'bg-violet-500/12',text:'Tree Planting Drive reached 76% volunteer fill rate',time:'5 hr ago'},
  {icon:'📊',bg:'bg-blue-500/12',text:'Post-event report generated for June Blood Camp',time:'1 day ago'},
]
const BAR_DATA=[{m:'Jan',h:120},{m:'Feb',h:200},{m:'Mar',h:150},{m:'Apr',h:280},{m:'May',h:190},{m:'Jun',h:310},{m:'Jul',h:240}]
const SKILL_PIE=[{name:'First Aid',v:30},{name:'Data Entry',v:21},{name:'Communication',v:14},{name:'Others',v:35}]
const PIE_COLORS=['#4f8ef7','#22d3a5','#f5a623','#7c6af7']
const CRISIS_SUBS=[
  {name:'Meena R.',current:'Registration (ends 1PM)',score:91},
  {name:'Kavya S.',current:'Free — arrived early',score:88},
  {name:'Raj P.',current:'Data Entry (free after 12:30)',score:74},
]

/* ═══════════════════════════════════════════════════
   SUB-PAGES
═══════════════════════════════════════════════════ */

/* ── Dashboard Home ── */
function OrgHome() {
  const {t}=useTranslation()
  const [showCrisis,setShowCrisis]=useState(false)
  const [newEvent,setNewEvent]=useState(false)

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-5">
        <StatCard icon="📅" value="4" label={t('organizer.active_events')} change="2 upcoming" color="blue"/>
        <StatCard icon="👥" value="127" label={t('organizer.confirmed_volunteers')} change="89% fill rate" color="green"/>
        <StatCard icon="⚠️" value="7" label={t('organizer.pending_matches')} change="Needs review" changeType="down" color="amber"/>
        <StatCard icon="📉" value="3" label={t('organizer.noshow_flags')} change="Check now" changeType="down" color="red"/>
      </div>

      {/* Alert banner */}
      <div className="bg-gradient-to-r from-red-500/08 to-amber-500/06 border border-red-500/25 rounded-2xl p-5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-3xl">⚠️</span>
          <div>
            <div className="font-semibold text-base text-amber-400">3 volunteers flagged as no-show risk for Jul 15 event</div>
            <div className="text-sm text-[#8b97b8] mt-0.5">AI detected low reliability scores. Consider adding backup volunteers.</div>
          </div>
        </div>
        <Button variant="danger" onClick={()=>setShowCrisis(true)}>🚨 Crisis Mode</Button>
      </div>

      <div className="grid grid-cols-2 gap-5">
        {/* Events table */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-5">
            <div className="font-head font-bold text-base">Events Overview</div>
            <Button size="sm" onClick={()=>setNewEvent(true)}>+ New</Button>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/07">
                {['Event','Date','Volunteers','Status'].map(h=>(
                  <th key={h} className="text-left text-xs text-[#5a6785] uppercase tracking-wider pb-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {EVENTS.map(e=>(
                <tr key={e.id} className="border-b border-white/04 hover:bg-white/02 transition-colors">
                  <td className="py-3.5 font-medium text-sm">{e.icon} {e.title}</td>
                  <td className="py-3.5 text-sm text-[#8b97b8]">{e.date}</td>
                  <td className="py-3.5 text-sm">{e.filled}/{e.total}</td>
                  <td className="py-3.5"><Badge variant={statusVariant(e.status)}>{e.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        {/* Live map */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="font-head font-bold text-base">Real-time Map View</div>
            <Badge variant="green" dot>Live</Badge>
          </div>
          <div className="rounded-xl h-52 flex items-center justify-center border border-white/07 relative overflow-hidden"
            style={{background:'linear-gradient(135deg,#141d35,#1a2540)'}}>
            <div className="absolute inset-0 opacity-5"
              style={{backgroundImage:'radial-gradient(circle,#4f8ef7 1px,transparent 1px)',backgroundSize:'28px 28px'}}/>
            <div className="text-center relative z-10">
              <div className="relative inline-block mb-3">
                <div className="w-3 h-3 bg-[#4f8ef7] rounded-full border-2 border-blue-400/40 shadow-lg shadow-blue-500/60 animate-pulse"/>
              </div>
              <div className="text-sm font-medium">PSG Arts College, Coimbatore</div>
              <div className="flex gap-2 justify-center mt-3 flex-wrap">
                <Badge variant="green" dot>24 checked in</Badge>
                <Badge variant="amber" dot>6 en route</Badge>
                <Badge variant="red" dot>3 no-show</Badge>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Activity feed */}
      <Card className="p-6">
        <div className="font-head font-bold text-base mb-5">Recent Activity</div>
        <div className="space-y-3">
          {ACTIVITY.map((a,i)=>(
            <div key={i} className="flex items-start gap-3 p-3.5 rounded-xl bg-[#141d35] border border-white/07">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${a.bg}`}>{a.icon}</div>
              <div className="flex-1"><div className="text-sm">{a.text}</div><div className="text-xs text-[#5a6785] mt-1">{a.time}</div></div>
            </div>
          ))}
        </div>
      </Card>

      {/* Crisis Modal */}
      <Modal open={showCrisis} onClose={()=>setShowCrisis(false)} title="🚨 Crisis Mode — Emergency Reallocation" size="md">
        <div className="bg-red-500/08 border border-red-500/20 rounded-xl p-4 mb-5 text-sm text-[#8b97b8]">
          ⚠️ <strong className="text-red-400">Donor Support (1PM–5PM)</strong> has 3 no-shows. Gemini found these substitutes from volunteers already at the event:
        </div>
        <div className="space-y-3 mb-5">
          {CRISIS_SUBS.map(s=>(
            <div key={s.name} className="flex items-center justify-between p-3.5 bg-[#141d35] border border-white/07 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#4f8ef7] to-[#7c6af7] flex items-center justify-center text-xs font-bold text-white">{s.name[0]}</div>
                <div><div className="font-medium text-sm">{s.name}</div><div className="text-xs text-[#5a6785]">{s.current}</div></div>
              </div>
              <div className="flex items-center gap-3">
                <ScoreRing score={s.score} size={40}/>
                <Button size="sm" onClick={()=>{toast.success(`${s.name} reallocated! FCM notification sent.`);setShowCrisis(false)}}>Reassign</Button>
              </div>
            </div>
          ))}
        </div>
        <Button className="w-full justify-center" onClick={()=>{toast.success('All 3 substitutes reassigned via Crisis Mode!');setShowCrisis(false)}}>
          ✦ Reassign All 3
        </Button>
      </Modal>

      {/* New Event Modal */}
      <NewEventModal open={newEvent} onClose={()=>setNewEvent(false)}/>
    </div>
  )
}

/* ── New Event Modal ── */
function NewEventModal({open,onClose}) {
  const {user}=useAuth()
  const [form,setForm]=useState({title:'',date:'',location:'',start:'09:00',end:'17:00',capacity:30,description:'',skills:[]})
  const [loading,setLoading]=useState(false)
  const toggleSkill=s=>setForm(f=>({...f,skills:f.skills.includes(s)?f.skills.filter(x=>x!==s):[...f.skills,s]}))

  const handleCreate=async()=>{
    if(!form.title||!form.date||!form.location){toast.error('Fill all required fields');return}
    setLoading(true)
    try{
      await eventService.createEvent(user.uid,form)
      toast.success('Event created! AI matching will run automatically.')
      onClose()
      setForm({title:'',date:'',location:'',start:'09:00',end:'17:00',capacity:30,description:'',skills:[]})
    }catch(e){toast.error('Failed to create event')}
    setLoading(false)
  }

  return (
    <Modal open={open} onClose={onClose} title="Create New Event" size="lg">
      <div className="space-y-4">
        <div><label className="block text-xs text-[#8b97b8] mb-1.5">Event Name *</label><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Blood Donation Camp"/></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-xs text-[#8b97b8] mb-1.5">Date *</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div>
          <div><label className="block text-xs text-[#8b97b8] mb-1.5">Location *</label><input value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="Venue or city"/></div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div><label className="block text-xs text-[#8b97b8] mb-1.5">Start Time</label><input type="time" value={form.start} onChange={e=>setForm({...form,start:e.target.value})}/></div>
          <div><label className="block text-xs text-[#8b97b8] mb-1.5">End Time</label><input type="time" value={form.end} onChange={e=>setForm({...form,end:e.target.value})}/></div>
          <div><label className="block text-xs text-[#8b97b8] mb-1.5">Volunteers Needed</label><input type="number" value={form.capacity} min="1" onChange={e=>setForm({...form,capacity:+e.target.value})}/></div>
        </div>
        <div><label className="block text-xs text-[#8b97b8] mb-1.5">Description</label><textarea rows={3} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Describe volunteer requirements..." className="resize-none"/></div>
        <div>
          <label className="block text-xs text-[#8b97b8] mb-2">Required Skills</label>
          <div className="flex flex-wrap gap-2">
            {SKILL_OPTIONS.slice(0,12).map(s=>(
              <span key={s} onClick={()=>toggleSkill(s)}
                className={`px-3 py-1.5 rounded-full text-xs cursor-pointer transition-all ${form.skills.includes(s)?'bg-blue-500/25 border border-blue-500/50 text-blue-300':'bg-[#1a2540] border border-white/07 text-[#8b97b8] hover:border-white/15'}`}>
                {s}
              </span>
            ))}
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <Button className="flex-1 justify-center" loading={loading} onClick={handleCreate}>✦ Create &amp; Run AI Matching</Button>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </Modal>
  )
}

/* ── Events List ── */
function OrgEvents() {
  const [newEvent,setNewEvent]=useState(false)
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-3">
          <input placeholder="🔍 Search events..." className="w-64"/>
          <select className="w-40"><option>All Status</option><option>Recruiting</option><option>Active</option><option>Completed</option></select>
        </div>
        <Button onClick={()=>setNewEvent(true)}>+ Create New Event</Button>
      </div>
      <div className="grid grid-cols-3 gap-5">
        {EVENTS.map(ev=>(
          <Card key={ev.id} hover className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{background:`${ev.color}20`}}>{ev.icon}</div>
              <Badge variant={statusVariant(ev.status)}>{ev.status}</Badge>
            </div>
            <div className="font-head font-bold text-base mb-1">{ev.title}</div>
            <div className="text-sm text-[#8b97b8] mb-1">📅 {ev.date}</div>
            <div className="text-sm text-[#8b97b8] mb-3">📍 {ev.location}</div>
            <ProgressBar value={ev.filled} max={ev.total} showLabel className="mb-3"/>
            <div className="flex gap-2 mt-4">
              <Button size="sm" className="flex-1 justify-center" onClick={()=>toast.success('Running AI matching...')}>Run AI Match</Button>
              <Button variant="ghost" size="sm" onClick={()=>toast('Edit coming soon')}>Edit</Button>
            </div>
          </Card>
        ))}
      </div>
      <NewEventModal open={newEvent} onClose={()=>setNewEvent(false)}/>
    </div>
  )
}

/* ── Matching Center ── */
function OrgMatching() {
  const {t}=useTranslation()
  const {matchVolunteersToTask,loading}=useGemini()
  const [matches,setMatches]=useState(MATCHES)
  const [tab,setTab]=useState('all')
  const [running,setRunning]=useState(false)

  const runMatching=async()=>{
    setRunning(true)
    toast.loading('✦ Gemini 1.5 Pro is analyzing 47 volunteer profiles...',{id:'match'})
    await new Promise(r=>setTimeout(r,3000))
    toast.success('12 matches generated! Review and approve below.',{id:'match'})
    setRunning(false)
  }

  const approve=id=>{setMatches(m=>m.map(x=>x.id===id?{...x,status:'approved'}:x));toast.success('Match approved! Volunteer will be notified.')}
  const reject=id=>{setMatches(m=>m.map(x=>x.id===id?{...x,status:'rejected'}:x));toast('Match rejected.',{icon:'ℹ️'})}

  const filtered=tab==='all'?matches:tab==='approved'?matches.filter(m=>m.status==='approved'):tab==='risk'?matches.filter(m=>m.risk==='high'):matches.filter(m=>m.status==='pending')

  return (
    <div className="space-y-5">
      {/* Header card */}
      <div className="bg-gradient-to-r from-violet-500/10 to-blue-500/08 border border-violet-500/20 rounded-2xl p-6 flex items-center justify-between">
        <div>
          <AiBadge label="Gemini 1.5 Pro · AI Matching Engine" className="mb-2"/>
          <h2 className="font-head font-bold text-xl">Volunteer-Task Matching Center</h2>
          <p className="text-sm text-[#8b97b8] mt-1">Blood Donation Camp · Jul 15 · 4 tasks · 30 volunteers needed</p>
        </div>
        <Button onClick={runMatching} loading={running} icon={<span>✦</span>}>
          {running?'Matching...':t('organizer.run_matching')}
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex bg-[#141d35] p-1 rounded-xl gap-1 w-fit">
        {[{k:'all',l:`All (${matches.length})`},{k:'pending',l:`Pending (${matches.filter(m=>m.status==='pending').length})`},{k:'approved',l:`Approved (${matches.filter(m=>m.status==='approved').length})`},{k:'risk',l:`At Risk (${matches.filter(m=>m.risk==='high').length})`}].map(t=>(
          <button key={t.k} onClick={()=>setTab(t.k)}
            className={`px-5 py-2 rounded-[10px] text-sm font-medium transition-all ${tab===t.k?'bg-[#161f38] text-[#e8edf8] shadow':'text-[#8b97b8] hover:text-white'}`}>
            {t.l}
          </button>
        ))}
      </div>

      {/* Match rows */}
      <div className="space-y-3">
        {filtered.map(m=>(
          <div key={m.id} className={`rounded-2xl border p-5 transition-all ${m.status==='approved'?'bg-emerald-500/04 border-emerald-500/25':m.status==='rejected'?'opacity-40 border-white/07 bg-[#141d35]':m.risk==='high'?'border-red-500/25 bg-red-500/03':'bg-[#161f38] border-white/07 hover:border-white/12'}`}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#4f8ef7] to-[#7c6af7] flex items-center justify-center text-sm font-bold text-white">{m.initials}</div>
                <div>
                  <div className="font-semibold">{m.name}</div>
                  <div className="text-xs text-[#8b97b8] mt-0.5">{m.task} · {m.time}</div>
                  <div className="flex gap-1.5 mt-1.5 flex-wrap">
                    {m.skills.map(s=><span key={s} className="px-2.5 py-0.5 rounded-full text-[11px] bg-blue-500/12 border border-blue-500/20 text-blue-400">{s}</span>)}
                    {m.lang&&<Badge variant="green" className="text-[11px]">{m.lang}</Badge>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <ScoreRing score={m.score} size={52}/>
                  <Badge variant={m.risk==='low'?'green':m.risk==='medium'?'amber':'red'} className="mt-2 text-[11px]">
                    {m.risk==='low'?'● Low risk':m.risk==='medium'?'● Med risk':'⚠ High risk'}
                  </Badge>
                </div>
                {m.status==='pending'&&(
                  <div className="flex flex-col gap-2">
                    <Button size="sm" onClick={()=>approve(m.id)}>✓ Approve</Button>
                    <Button variant="ghost" size="sm" onClick={()=>reject(m.id)}>✕ Reject</Button>
                  </div>
                )}
                {m.status==='approved'&&<Badge variant="green" className="text-sm px-4 py-2">✓ Approved</Badge>}
                {m.status==='rejected'&&<Badge variant="gray" className="text-sm px-4 py-2">Rejected</Badge>}
              </div>
            </div>
            <ExplanationBox explanation={m.explanation} risk={m.risk} className="mt-4"/>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── Attendance ── */
function OrgAttendance() {
  const [scanResult,setScanResult]=useState(null)
  const [manual,setManual]=useState('')

  const simulateScan=()=>{
    setTimeout(()=>{
      setScanResult('Priya K. — First Aid Station')
      toast.success('QR Scan: Priya K. checked in at 9:07 AM ✓')
    },1200)
  }
  const handleManual=()=>{
    if(!manual.trim())return
    toast.success(`${manual} checked in manually at ${new Date().toLocaleTimeString()}`)
    setManual('')
  }

  const statusColor={in:'text-emerald-400',absent:'text-red-400',pending:'text-amber-400'}
  const statusBadge={in:'green',absent:'red',pending:'amber'}
  const statusLabel={in:'Checked In',absent:'No Show',pending:'Pending'}

  return (
    <div className="grid grid-cols-2 gap-5">
      <Card className="p-6">
        <div className="font-head font-bold text-base mb-5">QR Scanner — Check-in</div>
        <div className="border-2 border-dashed border-white/12 rounded-xl p-8 text-center mb-5">
          <div className="text-5xl mb-3">📷</div>
          <div className="font-medium mb-2">Scan Volunteer QR Code</div>
          <div className="text-sm text-[#8b97b8] mb-4">Point camera at volunteer's QR code</div>
          <Button onClick={simulateScan}>▶ Simulate QR Scan</Button>
          {scanResult&&<div className="mt-3 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-sm text-emerald-400">✓ {scanResult}</div>}
        </div>
        <div className="font-head font-bold text-sm mb-3">Manual Check-in</div>
        <div className="flex gap-2">
          <input value={manual} onChange={e=>setManual(e.target.value)} placeholder="Enter volunteer name or ID..." className="flex-1"/>
          <Button size="sm" onClick={handleManual}>Check In</Button>
        </div>
      </Card>

      <Card className="p-6">
        <div className="font-head font-bold text-base mb-4">Attendance Status · Jul 15</div>
        <div className="grid grid-cols-3 gap-3 mb-5">
          {[{v:24,l:'Checked In',c:'text-emerald-400'},{v:6,l:'Pending',c:'text-amber-400'},{v:3,l:'No-Show',c:'text-red-400'}].map(s=>(
            <div key={s.l} className="text-center p-3 bg-[#141d35] border border-white/07 rounded-xl">
              <div className={`font-head text-2xl font-extrabold ${s.c}`}>{s.v}</div>
              <div className="text-xs text-[#8b97b8] mt-0.5">{s.l}</div>
            </div>
          ))}
        </div>
        <div className="space-y-2 max-h-72 overflow-y-auto">
          {ATTENDANCE.map((p,i)=>(
            <div key={i} className="flex items-center justify-between p-3 bg-[#141d35] border border-white/07 rounded-xl">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#4f8ef7] to-[#7c6af7] flex items-center justify-center text-xs font-bold text-white">{p.name[0]}</div>
                <div><div className="text-sm font-medium">{p.name}</div><div className="text-xs text-[#5a6785]">{p.task}</div></div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#8b97b8]">{p.time}</span>
                <Badge variant={statusBadge[p.status]}>{statusLabel[p.status]}</Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

/* ── Analytics ── */
function OrgAnalytics() {
  const {generateEventReport,loading}=useGemini()
  const [report,setReport]=useState(`📊 Blood Donation Camp · Jul 15 · AI Analysis\n\nSummary: The event achieved a 94% task completion rate with 127 of 143 assigned volunteers reporting. First Aid Station and Registration Desk were fully staffed; Donor Support saw 2 no-shows.\n\nKey Findings:\n• Tamil-speaking volunteers showed 23% higher engagement with donors.\n• Afternoon shift (1PM–5PM) had 3× higher no-show rate than morning.\n• Skill match accuracy: 91% — top across all events this year.\n\nRecommendations:\n1. Split Donor Support into 2 shorter shifts.\n2. Add backup assignments for all afternoon tasks.\n3. Prioritize Tamil-speaking volunteers for direct donor interaction.`)

  const regenerate=async()=>{
    toast.loading('Gemini generating report...',{id:'report'})
    await new Promise(r=>setTimeout(r,2500))
    setReport(`🔄 Updated Analysis · Blood Donation Camp\n\nSummary: Exceptional event execution — 94% completion rate with AI crisis reallocation reducing afternoon no-show impact by 60%.\n\nKey Insights:\n• AI matching accuracy: 94% — all approved matches showed up.\n• Tamil-speaking volunteers had 31% faster donor onboarding.\n• Peak productivity: 10AM–1PM. Concentrate critical tasks here.\n\nNext Event Recommendations:\n1. Add Tamil-language orientation session for morning volunteers.\n2. Schedule 20% more volunteers for afternoon shifts as buffer.\n3. Pre-assign 2 floating volunteers for crisis coverage.`)
    toast.success('Report regenerated!',{id:'report'})
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-5">
        <StatCard icon="📊" value="89%" label="Fill Rate" change="+4% vs last event" color="blue"/>
        <StatCard icon="✅" value="94%" label="Completion Rate" color="green"/>
        <StatCard icon="📉" value="11%" label="No-Show Rate" change="↓ 3% vs average" changeType="up" color="amber"/>
        <StatCard icon="⭐" value="4.8" label="Avg Satisfaction" color="purple"/>
      </div>

      <div className="grid grid-cols-2 gap-5">
        <Card className="p-6">
          <div className="font-head font-bold text-base mb-5">Volunteer Hours by Month</div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={BAR_DATA} margin={{top:0,right:0,bottom:0,left:-30}}>
              <XAxis dataKey="m" tick={{fill:'#5a6785',fontSize:11}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fill:'#5a6785',fontSize:10}} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{background:'#1a2540',border:'1px solid rgba(255,255,255,0.1)',borderRadius:'10px',color:'#e8edf8',fontSize:12}}/>
              <Bar dataKey="h" fill="url(#grad1)" radius={[4,4,0,0]}/>
              <defs><linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#4f8ef7"/><stop offset="100%" stopColor="#7c6af7"/></linearGradient></defs>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-6">
          <div className="font-head font-bold text-base mb-5">Skill Distribution</div>
          <div className="flex items-center gap-6">
            <PieChart width={120} height={120}>
              <Pie data={SKILL_PIE} cx={55} cy={55} innerRadius={35} outerRadius={55} dataKey="v" strokeWidth={0}>
                {SKILL_PIE.map((_,i)=><Cell key={i} fill={PIE_COLORS[i]}/>)}
              </Pie>
            </PieChart>
            <div className="space-y-2">
              {SKILL_PIE.map((s,i)=>(
                <div key={s.name} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{background:PIE_COLORS[i]}}/>
                  <span className="text-sm">{s.name}</span>
                  <span className="text-xs text-[#8b97b8] ml-auto">{s.v}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <AiBadge label="Gemini AI · Post-Event Report" className="mb-2"/>
            <div className="font-head font-bold text-base">AI-Generated Event Analysis</div>
          </div>
          <Button variant="secondary" size="sm" loading={loading} onClick={regenerate}>↻ Regenerate</Button>
        </div>
        <div className="bg-[#141d35] border border-white/07 rounded-xl p-5 text-sm text-[#8b97b8] leading-relaxed whitespace-pre-line">{report}</div>
        <div className="flex gap-3 mt-4">
          <Button variant="secondary" size="sm" onClick={()=>toast('Exporting to Google Sheets...',{icon:'📊'})}>Export to Sheets</Button>
          <Button variant="secondary" size="sm" onClick={()=>toast('Sharing via email...',{icon:'📧'})}>Share Report</Button>
        </div>
      </Card>
    </div>
  )
}

/* ── Fairness Report ── */
function OrgFairness() {
  const {analyzeFairness,loading}=useGemini()
  const [score]=useState(76)
  const patterns=[
    {level:'red',icon:'🔴',title:'High-skill task concentration',desc:'Priya K., Arun K., and Rema S. have received 78% of all first-aid and medical tasks over 3 months. Consider broadening the pool — 12 other qualified volunteers haven\'t been assigned yet.'},
    {level:'amber',icon:'🟡',title:'Shift preference imbalance',desc:'Morning shifts are consistently assigned to the same 15 volunteers. 22 volunteers who prefer mornings haven\'t been offered morning slots this quarter.'},
    {level:'green',icon:'🟢',title:'Language diversity is balanced',desc:'Tamil and English-speaking volunteers are being assigned proportionally to matching tasks. No action needed.'},
  ]
  const borderColor={red:'border-red-500/20 bg-red-500/04',amber:'border-amber-500/20 bg-amber-500/04',green:'border-emerald-500/20 bg-emerald-500/04'}
  return (
    <div className="space-y-5">
      <div className="bg-gradient-to-r from-violet-500/08 to-blue-500/06 border border-violet-500/20 rounded-2xl p-6">
        <div className="flex items-center gap-4 mb-5">
          <span className="text-4xl">⚖️</span>
          <div>
            <AiBadge label="Fairness AI Monitor" className="mb-2"/>
            <div className="font-head font-bold text-xl">Assignment Equity Report — July 2025</div>
            <div className="text-sm text-[#8b97b8] mt-1">Analyzes whether the same volunteers are repeatedly getting high-skill assignments</div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {[{v:<ScoreRing score={score} size={64}/>,l:'Fairness Score',s:'Good · Room to improve'},{v:<span className="font-head text-3xl font-extrabold text-amber-400">3</span>,l:'Patterns Flagged',s:'Needs attention'},{v:<span className="font-head text-3xl font-extrabold text-blue-300">47</span>,l:'Active Volunteers',s:'This month'}].map((s,i)=>(
            <div key={i} className="text-center p-4 bg-[#141d35] border border-white/07 rounded-xl">
              <div className="flex justify-center mb-2">{s.v}</div>
              <div className="font-semibold text-sm">{s.l}</div>
              <div className="text-xs text-[#5a6785] mt-1">{s.s}</div>
            </div>
          ))}
        </div>
      </div>

      <Card className="p-6">
        <div className="font-head font-bold text-base mb-4">Flagged Patterns</div>
        <div className="space-y-3">
          {patterns.map(p=>(
            <div key={p.title} className={`p-4 rounded-xl border ${borderColor[p.level]}`}>
              <div className="flex items-center gap-2 mb-2"><span className="text-lg">{p.icon}</span><strong className="text-sm">{p.title}</strong></div>
              <p className="text-sm text-[#8b97b8] leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

/* ── Notifications ── */
function OrgNotifications() {
  const NOTIFS=[
    {type:'crisis',icon:'🚨',title:'No-show risk: 3 volunteers for Jul 15',body:'AI detected high no-show risk for Donor Support task. Consider backups.',time:'1 hr ago',v:'red'},
    {type:'match',icon:'🧠',title:'AI Matching Complete: Blood Donation Camp',body:'12 volunteer-task matches generated. 4 pending your approval.',time:'2 hr ago',v:'blue'},
    {type:'confirm',icon:'✅',title:'Priya K. accepted First Aid Station',body:'Volunteer confirmed assignment. Reliability: 94%',time:'3 hr ago',v:'green'},
    {type:'report',icon:'📊',title:'Monthly Analytics Report Ready',body:'June performance report is ready. Completion rate: 94%, No-shows: 11%.',time:'1 day ago',v:'purple'},
  ]
  return (
    <div className="space-y-3">
      {NOTIFS.map((n,i)=>(
        <div key={i} className="flex items-start gap-4 p-4 bg-[#161f38] border border-white/07 rounded-xl hover:border-white/12 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-[#1a2540] flex items-center justify-center text-xl flex-shrink-0">{n.icon}</div>
          <div className="flex-1">
            <div className="font-medium text-sm">{n.title}</div>
            <div className="text-xs text-[#8b97b8] mt-1">{n.body}</div>
            <div className="text-xs text-[#5a6785] mt-1.5">{n.time}</div>
          </div>
          <Badge variant={n.v}>{n.type}</Badge>
        </div>
      ))}
    </div>
  )
}

/* ── Settings ── */
function OrgSettings() {
  const toggles=[
    {l:'Auto-run AI matching on event creation',on:true},
    {l:'Enable no-show prediction',on:true},
    {l:'Fairness monitoring',on:true},
    {l:'Crisis mode auto-alert',on:false},
    {l:'Post-event AI report',on:true},
  ]
  return (
    <div className="grid grid-cols-2 gap-5">
      <Card className="p-6">
        <div className="font-head font-bold text-base mb-5">Organization Info</div>
        <div className="space-y-4">
          <div><label className="block text-xs text-[#8b97b8] mb-1.5">Organization Name</label><input defaultValue="Coimbatore Blood Welfare Trust"/></div>
          <div><label className="block text-xs text-[#8b97b8] mb-1.5">Organization Type</label><select><option>NGO</option><option>College Body</option><option>Government</option></select></div>
          <div><label className="block text-xs text-[#8b97b8] mb-1.5">Primary City</label><input defaultValue="Coimbatore"/></div>
          <div><label className="block text-xs text-[#8b97b8] mb-1.5">Contact Email</label><input defaultValue="info@cbwt.org"/></div>
        </div>
        <Button className="mt-5" size="sm" onClick={()=>toast.success('Settings saved!')}>Save Changes</Button>
      </Card>
      <Card className="p-6">
        <div className="font-head font-bold text-base mb-5">AI Feature Settings</div>
        <div className="space-y-4">
          {toggles.map(t=>(
            <div key={t.l} className="flex items-center justify-between">
              <div className="text-sm pr-4">{t.l}</div>
              <div className={`w-11 h-6 rounded-full relative cursor-pointer flex-shrink-0 transition-colors ${t.on?'bg-[#4f8ef7]':'bg-[#1a2540] border border-white/10'}`}
                onClick={()=>toast('Toggle saved!')}>
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${t.on?'right-1':'left-1'}`}/>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 p-3 bg-violet-500/08 border border-violet-500/20 rounded-xl text-xs text-[#8b97b8]">
          ✦ AI decisions are always logged and require human approval. No volunteer is auto-assigned without organizer review.
        </div>
      </Card>
    </div>
  )
}

/* ═══════════════════════════════════════════════════
   MAIN EXPORT
═══════════════════════════════════════════════════ */
export default function OrganizerDashboard() {
  const {t}=useTranslation()
  const {user}=useAuth()
  return (
    <Routes>
      <Route path="/" element={<PageLayout title={t('nav.dashboard')} subtitle="Community coordination desk"><OrgHome/></PageLayout>}/>
      <Route path="/events" element={<PageLayout title="My Events"><OrgEvents/></PageLayout>}/>
      <Route path="/matching" element={<PageLayout title={t('nav.matching')}><OrgMatching/></PageLayout>}/>
      <Route path="/attendance" element={<PageLayout title={t('nav.attendance')}><OrgAttendance/></PageLayout>}/>
      <Route path="/analytics" element={<PageLayout title={t('nav.analytics')}><OrgAnalytics/></PageLayout>}/>
      <Route path="/fairness" element={<PageLayout title={t('nav.fairness')}><OrgFairness/></PageLayout>}/>
      <Route path="/notifications" element={<PageLayout title={t('nav.notifications')}><OrgNotifications/></PageLayout>}/>
      <Route path="/settings" element={<PageLayout title={t('nav.settings')}><OrgSettings/></PageLayout>}/>
    </Routes>
  )
}
