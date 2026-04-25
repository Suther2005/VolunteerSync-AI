import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Button from '../components/common/Button'
import Badge from '../components/common/Badge'
import Card from '../components/common/Card'
import ScoreRing from '../components/common/ScoreRing'
import ProgressBar from '../components/common/ProgressBar'
import ExplanationBox from '../components/ai/ExplanationBox'
import AiBadge from '../components/ai/AiBadge'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const EVENTS={
  e1:{title:'Blood Donation Camp',org:'Coimbatore Blood Welfare Trust',date:'Jul 15, 2025',time:'9AM–5PM',location:'PSG Arts College, Coimbatore',icon:'🩸',color:'#4f8ef7',filled:24,total:30,skills:['First Aid','Tamil','Nursing'],score:94,status:'recruiting',description:'Annual blood donation drive organized by Coimbatore Blood Welfare Trust. We need trained first-aid volunteers and Tamil-speaking coordinators to assist donors.',tasks:[{name:'First Aid Station',slots:'2/4',time:'9AM–5PM',skills:['First Aid','Nursing']},{name:'Registration Desk',slots:'3/4',time:'9AM–1PM',skills:['Data Entry']},{name:'Donor Support',slots:'1/3',time:'1PM–5PM',skills:['Counselling','Tamil']},{name:'Data Entry',slots:'2/2',time:'9AM–5PM',skills:['Data Entry']}]},
}

export default function EventDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { role } = useAuth()
  const ev = EVENTS[id] || EVENTS.e1
  return (
    <div className="min-h-screen bg-[#0a0f1e] p-8">
      <button onClick={()=>navigate(-1)} className="flex items-center gap-2 text-sm text-[#8b97b8] hover:text-[#e8edf8] mb-6 transition-colors">← Back</button>
      <div className="max-w-4xl mx-auto space-y-5">
        <Card className="p-7">
          <div className="flex items-start justify-between mb-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl" style={{background:`${ev.color}20`}}>{ev.icon}</div>
              <div>
                <AiBadge label={`${ev.score}% Match for you`} className="mb-2"/>
                <h1 className="font-head text-2xl font-extrabold">{ev.title}</h1>
                <p className="text-[#8b97b8] text-sm mt-1">{ev.org}</p>
              </div>
            </div>
            <Badge variant={ev.status==='recruiting'?'blue':'green'}>{ev.status}</Badge>
          </div>
          <div className="grid grid-cols-4 gap-4 mb-5">
            {[{i:'📅',l:'Date & Time',v:`${ev.date} · ${ev.time}`},{i:'📍',l:'Location',v:ev.location},{i:'👥',l:'Volunteers',v:`${ev.filled}/${ev.total}`},{i:'⏰',l:'Duration',v:'8 hours'}].map(s=>(
              <div key={s.l} className="p-3 bg-[#141d35] border border-white/07 rounded-xl">
                <div className="text-xs text-[#5a6785] mb-1">{s.i} {s.l}</div>
                <div className="text-sm font-medium">{s.v}</div>
              </div>
            ))}
          </div>
          <ProgressBar value={ev.filled} max={ev.total} showLabel className="mb-4"/>
          <div className="flex flex-wrap gap-2 mb-5">
            {ev.skills.map(s=><Badge key={s} variant="blue">{s}</Badge>)}
          </div>
          <p className="text-sm text-[#8b97b8] leading-relaxed">{ev.description}</p>
        </Card>

        <Card className="p-6">
          <div className="font-head font-bold text-base mb-4">Tasks</div>
          <div className="space-y-3">
            {ev.tasks.map(t=>(
              <div key={t.name} className="flex items-center justify-between p-4 bg-[#141d35] border border-white/07 rounded-xl">
                <div>
                  <div className="font-medium text-sm">{t.name}</div>
                  <div className="text-xs text-[#5a6785] mt-1">{t.time}</div>
                  <div className="flex gap-1.5 mt-2">{t.skills.map(s=><Badge key={s} variant="blue" className="text-[11px]">{s}</Badge>)}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold">{t.slots} slots</div>
                  <Button size="sm" className="mt-2" onClick={()=>toast.success(`Expressed interest in ${t.name}!`)}>Express Interest</Button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <ExplanationBox explanation={`You were matched to this event because your <strong>First Aid + Nursing</strong> skills match the primary requirements. You speak Tamil as required, and are located near ${ev.location}.`} risk="low"/>

        <div className="flex gap-3">
          <Button className="flex-1 justify-center" size="lg" onClick={()=>{toast.success('Interest registered! Organizer will contact you.');navigate(-1)}}>🙋 Register Interest</Button>
          <Button variant="ghost" size="lg" onClick={()=>navigate(-1)}>Maybe Later</Button>
        </div>
      </div>
    </div>
  )
}
