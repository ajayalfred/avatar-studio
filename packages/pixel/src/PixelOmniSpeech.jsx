'use client';

import {forwardRef, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {PixelOmni} from './PixelOmni.jsx';
import {getArtwork} from './definition.js';
import {actionPixelFrame} from '../../../src/pixel-omni/activities.js';
import {bindSpeechShimmer} from './speech-motion.js';
import {bindSpeechStream} from './speech-stream.js';
import {bindSpeechOverlay} from './speech-overlay.js';
import {SPEECH_ARROW_PATHS, SPEECH_ARROW_SIZE,
  SPEECH_FONT, SPEECH_RADIUS, SPEECH_PADDING, SPEECH_FONT_SIZE, SPEECH_LINE_HEIGHT, speechVisibleInsets} from './speech-shape.js';

const opposites = {top:'bottom',right:'left',bottom:'top',left:'right'};
const hiddenText = {position:'absolute',width:1,height:1,padding:0,overflow:'hidden',clipPath:'inset(50%)',whiteSpace:'nowrap'};
const themes = {
  light: {'--omni-speech-background':'#fff','--omni-speech-color':'#171717','--omni-speech-shimmer-base':'#636363'},
  dark: {'--omni-speech-background':'#000','--omni-speech-color':'#fff','--omni-speech-shimmer-base':'#a6a6a6'},
};

/** The SVG avatar contract stays unchanged; this opt-in composition adds speech. */
export const PixelOmniSpeech = /* @__PURE__ */ forwardRef(function PixelOmniSpeech({
  message = '', messageShimmer = true, messageStream = true, messageMaxWidth = 280,
  speechPosition = 'top', speechTheme = 'light',
  containerClassName, containerStyle,
  size = 48, detail = 16, scene = 'default', active = true, animated = true, ...avatarProps
}, ref) {
  if (!Object.hasOwn(opposites,speechPosition)) throw new RangeError('Speech position must be top, right, bottom or left.');
  if (!Object.hasOwn(themes,speechTheme)) throw new RangeError('Speech theme must be light or dark.');
  const anchor = useRef(null), bubbleRef = useRef(null), text = useRef(null), streamedText = useRef(null), streamState = useRef({});
  const initialMessage = useRef(message);
  const [portalHost,setPortalHost] = useState(null);
  const hasMessage = Boolean(message.trim());
  const shimmer = hasMessage && messageShimmer && active && animated;
  useLayoutEffect(()=>{if(hasMessage)setPortalHost(anchor.current.ownerDocument.body);},[hasMessage]);
  useEffect(() => {
    if (shimmer && text.current) return bindSpeechShimmer(text.current,{visibilityTarget:anchor.current});
  }, [shimmer,portalHost]);
  useLayoutEffect(() => {
    if (!hasMessage) { streamState.current = {}; return; }
    if (streamedText.current) return bindSpeechStream(streamedText.current, message, {
      enabled:messageStream && active && animated, state:streamState.current, identity:avatarProps.avatar.seed,visibilityTarget:anchor.current,
    });
  }, [message, hasMessage, messageStream, active, animated, avatarProps.avatar.seed,portalHost]);
  const artwork = getArtwork(avatarProps.avatar,detail);
  const insets = useMemo(()=>speechVisibleInsets(avatarProps.avatar,artwork,scene,actionPixelFrame),[avatarProps.avatar,artwork,scene]);
  const vertical = speechPosition === 'top' || speechPosition === 'bottom';
  const arrowEdge = opposites[speechPosition];
  const sizeCss = typeof size === 'number' ? `${size}px` : size;
  const gap = `calc(${SPEECH_ARROW_SIZE+2}px - ${sizeCss} * ${insets[speechPosition]})`;
  const arrowStyle = vertical
    ? {[speechPosition === 'top' ? 'top' : 'bottom']:'calc(100% - 1px)',left:'50%',transform:'translateX(-50%)',width:12,height:6}
    : {[speechPosition === 'left' ? 'left' : 'right']:'calc(100% - 1px)',top:'50%',transform:'translateY(-50%)',width:6,height:12};
  const maxWidth = typeof messageMaxWidth === 'number' ? `${messageMaxWidth}px` : messageMaxWidth;
  const variables = {...themes[speechTheme],...Object.fromEntries(Object.entries(containerStyle||{}).filter(([key])=>key.startsWith('--')))};
  const fallbackPosition = vertical
    ? {[speechPosition==='top'?'bottom':'top']:`calc(100% + ${gap})`,left:'50%',transform:'translateX(-50%)'}
    : {[speechPosition==='left'?'right':'left']:`calc(100% + ${gap})`,top:'50%',transform:'translateY(-50%)'};
  useLayoutEffect(()=>{
    if(hasMessage && portalHost) return bindSpeechOverlay(anchor.current,bubbleRef.current,{position:speechPosition,insets});
  },[hasMessage,portalHost,speechPosition,insets,maxWidth,size]);
  const bubble = hasMessage && <span ref={bubbleRef} data-pixel-speech="" data-speech-theme={speechTheme} role={avatarProps.decorative ? undefined : 'status'}
      aria-live={avatarProps.decorative ? undefined : 'polite'} aria-atomic={avatarProps.decorative ? undefined : 'true'} aria-hidden={avatarProps.decorative || undefined}
      style={{position:portalHost?'fixed':'absolute',display:'block',pointerEvents:'none',zIndex:2147483000,
        ...(portalHost ? {left:0,top:0} : fallbackPosition),...variables,
        maxWidth:`min(${maxWidth}, calc(100vw - 16px))`,minWidth:0,width:'max-content',
        filter:`drop-shadow(0 3px 10px rgb(0 0 0 / ${speechTheme === 'light' ? '.12' : '.16'}))`,
        color:'var(--omni-speech-color)'}}>
      <svg data-speech-arrow="" xmlns="http://www.w3.org/2000/svg" viewBox={vertical ? '0 0 12 6' : '0 0 6 12'} aria-hidden="true" focusable="false"
        shapeRendering="geometricPrecision" style={{position:'absolute',...arrowStyle,
          display:'block',imageRendering:'auto',pointerEvents:'none',overflow:'visible'}}>
        <path d={SPEECH_ARROW_PATHS[arrowEdge]} fill="var(--omni-speech-background)" />
      </svg>
      <span data-speech-body="" style={{display:'block',position:'relative',boxSizing:'border-box',
        padding:SPEECH_PADDING,borderRadius:SPEECH_RADIUS,background:'var(--omni-speech-background)',
        fontFamily:SPEECH_FONT,fontSize:SPEECH_FONT_SIZE,fontWeight:500,lineHeight:`${SPEECH_LINE_HEIGHT}px`,
        textAlign:'start',textTransform:'none',letterSpacing:'normal',whiteSpace:'pre-wrap',overflowWrap:'anywhere',
        maxHeight:'calc(100dvh - 24px)',overflow:'hidden'}}>
        <span data-speech-announcement="" style={hiddenText}>{message}</span>
        <span aria-hidden="true" style={{display:'grid'}}>
          {/* Reserve the final message footprint so streaming never moves the avatar or triangle. */}
          <span data-speech-measure="" style={{gridArea:'1 / 1',visibility:'hidden'}}>{message}</span>
          <span ref={text} data-speech-shimmer="static" style={{display:'block',gridArea:'1 / 1',minWidth:0,
            backgroundRepeat:'no-repeat',backgroundSize:'calc(200% + 56px) 100%',
            backgroundPosition:'0 0',backgroundClip:'text',WebkitBackgroundClip:'text'}}>
            <span ref={streamedText} data-speech-stream="complete">{initialMessage.current}</span>
          </span>
        </span>
      </span>
    </span>;
  return <span ref={anchor} className={containerClassName} data-pixel-speaker="" data-speech-position={speechPosition} data-speech-theme={speechTheme}
    style={{display:'inline-flex',position:'relative',alignItems:'center',verticalAlign:'top',boxSizing:'border-box',
      width:'fit-content',maxWidth:'100%',minWidth:0,...variables,...containerStyle}}>
    <span data-speech-avatar="" style={{display:'flex',justifyContent:'center',flexShrink:0}}>
      <PixelOmni {...avatarProps} size={size} detail={detail} scene={scene} active={active} animated={animated} ref={ref} />
    </span>
    {portalHost ? createPortal(bubble,portalHost) : bubble}
  </span>;
});
