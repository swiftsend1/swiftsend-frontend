import PropTypes from 'prop-types';

/** A phone showing the mobile money PIN request, so people know what to look for. */
const PhonePrompt = ({ amount, caption }) => (
  <figure className="flex flex-col items-center gap-2">
    <div className="ss-phone relative h-[188px] w-[108px] rounded-[22px] border-[5px] border-[#171717] bg-[#e9e6dc] p-2 shadow-xl dark:bg-[#2a2720]" aria-hidden="true">
      <span className="absolute left-1/2 top-1.5 h-1.5 w-8 -translate-x-1/2 rounded-full bg-[#171717]" />
      <div className="ss-prompt mt-7 rounded-xl bg-white p-2 text-center text-[#171717] shadow-md">
        <p className="text-[7px] font-black uppercase tracking-wider text-emerald-700">Mobile money</p>
        <p className="mt-1 text-[8px] font-semibold leading-tight">Pay <b>{amount}</b> to SwiftSend?</p>
        <p className="mt-1.5 text-[7px] text-neutral-500">Enter PIN</p>
        <div className="mt-1 flex justify-center gap-1">
          {[0, 1, 2, 3].map((i) => <span key={i} className="ss-pin h-1.5 w-1.5 rounded-full bg-[#171717]" style={{ animationDelay: `${0.9 + i * 0.35}s` }} />)}
        </div>
        <span className="mt-2 block rounded-md bg-emerald-600 py-0.5 text-[7px] font-black text-white">OK</span>
      </div>
    </div>
    {caption && <figcaption className="ss-copy max-w-[220px] text-center text-xs">{caption}</figcaption>}
  </figure>
);

PhonePrompt.propTypes = { amount: PropTypes.string.isRequired, caption: PropTypes.string };

export default PhonePrompt;
