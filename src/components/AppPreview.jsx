import { ArrowDownLeft, ArrowUpRight, Repeat, Upload } from 'lucide-react';
import Logo from './Logo';

/** A phone showing the SwiftSend app's home screen (illustrative). */
const AppPreview = () => (
  <div className="relative mx-auto w-[270px] shrink-0" aria-label="SwiftSend app preview" role="img">
    <div className="absolute -inset-8 rounded-full bg-[#e4b638]/25 blur-3xl" aria-hidden="true" />
    <div className="relative rounded-[42px] border-[9px] border-[#171717] bg-[#0f0f0f] p-3 shadow-2xl" aria-hidden="true">
      <div className="mx-auto mb-3 h-5 w-24 rounded-full bg-black" />
      <div className="flex items-center gap-2 px-1">
        <Logo size={24} />
        <span className="text-[11px] font-black text-white">SwiftSend</span>
        <span className="ml-auto grid h-6 w-6 place-items-center rounded-full bg-white/10 text-[9px] font-black text-white">N</span>
      </div>
      <p className="mt-3 px-1 text-[10px] text-white/50">Welcome back</p>
      <p className="px-1 text-base font-black text-white">Neema</p>
      <div className="mt-3 rounded-2xl p-3 text-white" style={{ background: 'linear-gradient(125deg,#1d1d1d,#2b261a 65%,#6a5219)' }}>
        <p className="text-[9px] text-white/60">Total balance</p>
        <p className="text-xl font-black">Ksh 48,250.00</p>
        <div className="mt-2 flex gap-1.5 text-[8px] font-bold">
          <span className="rounded-full bg-white/10 px-2 py-0.5">USDT 250.00</span>
          <span className="rounded-full bg-white/10 px-2 py-0.5">USDC 120.00</span>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-1.5">
        {[[ArrowUpRight, 'Send'], [ArrowDownLeft, 'Receive'], [Repeat, 'Swap'], [Upload, 'Withdraw']].map(([Icon, label]) => (
          <div key={label} className="flex flex-col items-center gap-1 rounded-xl bg-white/[.06] py-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#e4b638] text-[#171717]"><Icon size={13} /></span>
            <span className="text-[8px] font-bold text-white/80">{label}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 px-1 text-[10px] font-black text-white">Recent activity</p>
      {[['To Amani Juma', 'Delivered', '− Ksh 5,050.00'], ['From Grace Nakato', 'Received', '+ Ksh 3,180.00'], ['Swapped USDT', 'Completed', '+ Ksh 6,394.00']].map(([title, status, amount]) => (
        <div key={title} className="mt-1.5 flex items-center gap-2 rounded-xl bg-white/[.04] px-2 py-1.5">
          <span className="h-6 w-6 rounded-lg bg-[#e4b638]/20" />
          <span className="min-w-0 flex-1"><span className="block truncate text-[9px] font-bold text-white">{title}</span><span className="block text-[8px] text-emerald-400">{status}</span></span>
          <span className="text-[9px] font-black text-white">{amount}</span>
        </div>
      ))}
      <div className="mx-auto mt-3 h-1 w-20 rounded-full bg-white/30" />
    </div>
  </div>
);

export default AppPreview;
