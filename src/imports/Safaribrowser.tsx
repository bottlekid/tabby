import clsx from "clsx";
import svgPaths from "./svg-k6od6vlto5";
import imgScreenImage from "../../assets/0f49804b10bb20a7cc72ae4ec8f3eabab1ce8091.png";
type WrapperProps = {
  additionalClassNames?: string;
};

function Wrapper({ children, additionalClassNames = "" }: React.PropsWithChildren<WrapperProps>) {
  return (
    <div className={clsx("absolute h-[22px] top-[8px] w-[37px]", additionalClassNames)}>
      <div className="absolute inset-[0_0_-4.55%_0]">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 37 23">
          {children}
        </svg>
      </div>
    </div>
  );
}
type PrevBtnProps = {
  additionalClassNames?: string;
};

function PrevBtn({ children, additionalClassNames = "" }: React.PropsWithChildren<PrevBtnProps>) {
  return (
    <div className={clsx("h-[22px] w-[24px]", additionalClassNames)}>
      <div className="absolute inset-[0_0_-4.55%_0]">
        <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 23">
          {children}
        </svg>
      </div>
    </div>
  );
}

export default function Safaribrowser() {
  return (
    <div className="relative size-full" data-name="safaribrowser">
      <div className="absolute backdrop-blur-[8px] bg-[rgba(255,255,255,0.25)] h-[800px] left-0 rounded-[5px] shadow-[0px_10px_30px_0px_rgba(0,0,0,0.25)] top-0 w-[1280px]" data-name="shadow" />
      <div className="absolute h-[800px] left-0 overflow-clip top-0 w-[1280px]" data-name="safaribrowser">
        <div className="absolute inset-[38px_0_0_0]" data-name="screen_image">
          <img alt="" className="absolute block max-w-none size-full" height="762" src={imgScreenImage} width="1280" />
        </div>
        <div className="absolute h-[37px] left-0 right-0 top-0" data-name="bar.bg">
          <div className="absolute inset-[0_0_-2.7%_0]">
            <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 1280 38">
              <g filter="url(#filter0_d_1_64)" id="bar.bg">
                <path d={svgPaths.pacdf580} fill="url(#paint0_linear_1_64)" />
                <path d={svgPaths.p41b2a00} stroke="url(#paint1_linear_1_64)" />
              </g>
              <defs>
                <filter colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" height="38" id="filter0_d_1_64" width="1280" x="0" y="0">
                  <feFlood floodOpacity="0" result="BackgroundImageFix" />
                  <feColorMatrix in="SourceAlpha" result="hardAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" />
                  <feOffset dy="1" />
                  <feColorMatrix type="matrix" values="0 0 0 0 0.709804 0 0 0 0 0.705882 0 0 0 0 0.709804 0 0 0 1 0" />
                  <feBlend in2="BackgroundImageFix" mode="normal" result="effect1_dropShadow_1_64" />
                  <feBlend in="SourceGraphic" in2="effect1_dropShadow_1_64" mode="normal" result="shape" />
                </filter>
                <linearGradient gradientUnits="userSpaceOnUse" id="paint0_linear_1_64" x1="640" x2="640" y1="0" y2="37">
                  <stop stopColor="#EBEAEB" />
                  <stop offset="1" stopColor="#D7D6D7" />
                </linearGradient>
                <linearGradient gradientUnits="userSpaceOnUse" id="paint1_linear_1_64" x1="640" x2="640" y1="0" y2="37">
                  <stop stopColor="#F3F3F3" />
                  <stop offset="0.112289" stopColor="#EAE9EA" />
                  <stop offset="1" stopColor="#D8D7D8" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
        <div className="absolute h-[12px] left-[13px] top-[12px] w-[52px]" data-name="Action.bttn">
          <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 52 12">
            <g id="Action.bttn">
              <circle cx="6" cy="6" fill="var(--fill-0, #FC615C)" id="close.btn" r="5.5" stroke="var(--stroke-0, #ED5652)" />
              <circle cx="26" cy="6" fill="var(--fill-0, #FDBE40)" id="restore.btn" r="5.5" stroke="var(--stroke-0, #ECB140)" />
              <circle cx="46" cy="6" fill="var(--fill-0, #34CA49)" id="minimize.btn" r="5.5" stroke="var(--stroke-0, #32BC42)" />
            </g>
          </svg>
        </div>
        <PrevBtn additionalClassNames="absolute left-[78px] top-[8px]">
          <g id="prev.btn">
            <g filter="url(#filter0_d_1_74)" id="prev.btn_2">
              <rect fill="var(--fill-0, white)" height="22" rx="3" width="24" />
            </g>
            <path d="M14 6L9 11L14 16" id="arrow" stroke="var(--stroke-0, #595959)" strokeLinecap="square" />
          </g>
          <defs>
            <filter colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" height="23" id="filter0_d_1_74" width="24" x="0" y="0">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feColorMatrix in="SourceAlpha" result="hardAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" />
              <feOffset dy="1" />
              <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.12 0" />
              <feBlend in2="BackgroundImageFix" mode="normal" result="effect1_dropShadow_1_74" />
              <feBlend in="SourceGraphic" in2="effect1_dropShadow_1_74" mode="normal" result="shape" />
            </filter>
          </defs>
        </PrevBtn>
        <div className="absolute flex h-[22px] items-center justify-center left-[104px] top-[8px] w-[24px]">
          <div className="-scale-y-100 flex-none rotate-180">
            <PrevBtn additionalClassNames="relative">
              <g id="prev.btn">
                <g filter="url(#filter0_d_1_55)" id="prev.btn_2">
                  <rect fill="var(--fill-0, white)" height="22" rx="3" transform="matrix(-1 0 0 1 24 0)" width="24" />
                </g>
                <path d="M14 6L9 11L14 16" id="arrow" stroke="var(--stroke-0, #B1B1B1)" strokeLinecap="square" />
              </g>
              <defs>
                <filter colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" height="23" id="filter0_d_1_55" width="24" x="0" y="0">
                  <feFlood floodOpacity="0" result="BackgroundImageFix" />
                  <feColorMatrix in="SourceAlpha" result="hardAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" />
                  <feOffset dy="1" />
                  <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.12 0" />
                  <feBlend in2="BackgroundImageFix" mode="normal" result="effect1_dropShadow_1_55" />
                  <feBlend in="SourceGraphic" in2="effect1_dropShadow_1_55" mode="normal" result="shape" />
                </filter>
              </defs>
            </PrevBtn>
          </div>
        </div>
        <Wrapper additionalClassNames="left-[139px]">
          <g id="option.btn">
            <g filter="url(#filter0_d_1_50)" id="option.btn_2">
              <rect fill="var(--fill-0, white)" height="22" rx="3" width="37" />
            </g>
            <path d={svgPaths.p2396cd00} id="Vector" stroke="var(--stroke-0, #595959)" />
            <path d={svgPaths.pce1b800} id="Vector_2" stroke="var(--stroke-0, #B1B1B1)" />
          </g>
          <defs>
            <filter colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" height="23" id="filter0_d_1_50" width="37" x="0" y="0">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feColorMatrix in="SourceAlpha" result="hardAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" />
              <feOffset dy="1" />
              <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.12 0" />
              <feBlend in2="BackgroundImageFix" mode="normal" result="effect1_dropShadow_1_50" />
              <feBlend in="SourceGraphic" in2="effect1_dropShadow_1_50" mode="normal" result="shape" />
            </filter>
          </defs>
        </Wrapper>
        <div className="absolute right-0 size-[24px] top-[13px]" data-name="Add.btn">
          <svg className="absolute block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 24 24">
            <g id="Add.btn">
              <rect fill="url(#paint0_linear_1_45)" height="24" id="block" width="24" />
              <path d="M0.5 24V0M0 0.5H24" id="line" stroke="var(--stroke-0, #ADADAD)" />
              <path d="M12.5 7.5V17.5M7.5 12.5H17.5" id="add" stroke="var(--stroke-0, #8B8A8B)" strokeLinecap="square" />
            </g>
            <defs>
              <linearGradient gradientUnits="userSpaceOnUse" id="paint0_linear_1_45" x1="12" x2="12" y1="0" y2="24">
                <stop stopColor="#D5D4D5" />
                <stop offset="1" stopColor="#C7C6C7" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <Wrapper additionalClassNames="right-[82px]">
          <g id="share.btn">
            <g filter="url(#filter0_d_1_70)" id="share.btn_2">
              <rect fill="var(--fill-0, white)" height="22" rx="3" width="37" />
            </g>
            <path d={svgPaths.pcb84da0} id="share" stroke="var(--stroke-0, #585858)" strokeLinecap="square" />
          </g>
          <defs>
            <filter colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" height="23" id="filter0_d_1_70" width="37" x="0" y="0">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feColorMatrix in="SourceAlpha" result="hardAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" />
              <feOffset dy="1" />
              <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.12 0" />
              <feBlend in2="BackgroundImageFix" mode="normal" result="effect1_dropShadow_1_70" />
              <feBlend in="SourceGraphic" in2="effect1_dropShadow_1_70" mode="normal" result="shape" />
            </filter>
          </defs>
        </Wrapper>
        <Wrapper additionalClassNames="right-[37px]">
          <g id="view.search.btn">
            <g filter="url(#filter0_d_1_66)" id="view.search.btn_2">
              <rect fill="var(--fill-0, white)" height="22" rx="3" width="37" />
            </g>
            <path d={svgPaths.p6a8e400} id="view" stroke="var(--stroke-0, #585858)" strokeLinecap="square" />
          </g>
          <defs>
            <filter colorInterpolationFilters="sRGB" filterUnits="userSpaceOnUse" height="23" id="filter0_d_1_66" width="37" x="0" y="0">
              <feFlood floodOpacity="0" result="BackgroundImageFix" />
              <feColorMatrix in="SourceAlpha" result="hardAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" />
              <feOffset dy="1" />
              <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.12 0" />
              <feBlend in2="BackgroundImageFix" mode="normal" result="effect1_dropShadow_1_66" />
              <feBlend in="SourceGraphic" in2="effect1_dropShadow_1_66" mode="normal" result="shape" />
            </filter>
          </defs>
        </Wrapper>
        <div className="absolute h-[23px] left-[217px] overflow-clip right-[216px] top-[8px]" data-name="address.bar">
          <div className="absolute bg-white h-[22px] left-0 right-0 rounded-[3px] shadow-[0px_1px_0px_0px_rgba(0,0,0,0.12)] top-0" data-name="address.bar" />
          <p className="absolute font-['SF_Compact_Display:Regular',sans-serif] leading-[normal] left-[calc(50%-35.5px)] not-italic text-[12px] text-black top-[calc(50%-7.5px)]">safaribrowser</p>
          <div className="absolute h-[12px] right-[7px] top-[5px] w-[10px]" data-name="refresh">
            <div className="absolute inset-[-10.17%_-5%_-4.17%_-5%]">
              <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 11 13.7203">
                <g id="refresh">
                  <path d={svgPaths.p8b56d80} fill="var(--fill-0, #7E7E7E)" />
                  <path d={svgPaths.p284e6280} stroke="var(--stroke-0, #7E7E7E)" strokeLinecap="square" />
                </g>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}