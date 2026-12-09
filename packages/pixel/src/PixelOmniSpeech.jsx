'use client';

import {forwardRef, useEffect, useMemo, useRef} from 'react';
import {PixelOmni} from './PixelOmni.jsx';
import {getArtwork} from './definition.js';
import {actionPixelFrame} from '../../../src/pixel-omni/activities.js';
import {bindSpeechShimmer} from './speech-motion.js';
import {bindSpeechStream} from './speech-stream.js';
import {SPEECH_ARROW_PATHS, SPEECH_ARROW_SIZE,
  SPEECH_FONT, SPEECH_RADIUS, SPEECH_PADDING, SPEECH_FONT_SIZE, SPEECH_LINE_HEIGHT, speechVisibleInsets} from './speech-shape.js';

const opposites = {top:'bottom',right:'left',bottom:'top',left:'right'};
const margins = {top:'marginBottom',right:'marginLeft',bottom:'marginTop',left:'marginRight'};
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
  const text = useRef(null), streamedText = useRef(null), streamState = useRef({});
  const hasMessage = Boolean(message.trim());
  const shimmer = hasMessage && messageShimmer && active && animated;
  useEffect(() => {
    if (shimmer && text.current) return bindSpeechShimmer(text.current);
  }, [shimmer]);
  useEffect(() => {
    if (!hasMessage) { streamState.current = {}; return; }
    if (streamedText.current) return bindSpeechStream(streamedText.current, message, {
      enabled:messageStream && active && animated, state:streamState.current, identity:avatarProps.avatar.seed,
    });
  }, [message, hasMessage, messageStream, active, animated, avatarProps.avatar.seed]);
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
  return <span className={containerClassName} data-pixel-speaker="" data-speech-position={speechPosition} data-speech-theme={speechTheme}
    style={{display:'inline-flex',flexDirection:hasMessage ? {top:'column-reverse',bottom:'column',left:'row-reverse',right:'row'}[speechPosition] : 'column',
      alignItems:'center',verticalAlign:'top',boxSizing:'border-box',
      width:'fit-content',maxWidth:'100%',minWidth:0,...themes[speechTheme],...containerStyle}}>
    <span data-speech-avatar="" style={{position:'relative',zIndex:1,display:'flex',justifyContent:'center',flexShrink:0}}>
      <PixelOmni {...avatarProps} size={size} detail={detail} scene={scene} active={active} animated={animated} ref={ref} />
    </span>
    {hasMessage && <span data-pixel-speech="" role={avatarProps.decorative ? undefined : 'status'}
      aria-live={avatarProps.decorative ? undefined : 'polite'} aria-atomic={avatarProps.decorative ? undefined : 'true'} aria-hidden={avatarProps.decorative || undefined}
      style={{position:'relative',display:'block',[margins[speechPosition]]:gap,maxWidth:`min(${maxWidth}, 100%)`,minWidth:0,flexShrink:1,
        width:'max-content',filter:`drop-shadow(0 3px 10px rgb(0 0 0 / ${speechTheme === 'light' ? '.12' : '.16'}))`,
        color:'var(--omni-speech-color)'}}>
      <svg data-speech-arrow="" xmlns="http://www.w3.org/2000/svg" viewBox={vertical ? '0 0 12 6' : '0 0 6 12'} aria-hidden="true" focusable="false"
        shapeRendering="geometricPrecision" style={{position:'absolute',...arrowStyle,
          display:'block',imageRendering:'auto',pointerEvents:'none',overflow:'visible'}}>
        <path d={SPEECH_ARROW_PATHS[arrowEdge]} fill="var(--omni-speech-background)" />
      </svg>
      <span data-speech-body="" style={{display:'block',position:'relative',boxSizing:'border-box',
        padding:SPEECH_PADDING,borderRadius:SPEECH_RADIUS,background:'var(--omni-speech-background)',
        fontFamily:SPEECH_FONT,fontSize:SPEECH_FONT_SIZE,fontWeight:500,lineHeight:`${SPEECH_LINE_HEIGHT}px`,
        textAlign:'start',textTransform:'none',letterSpacing:'normal',whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>
        <span data-speech-announcement="" style={hiddenText}>{message}</span>
        <span aria-hidden="true" style={{display:'grid'}}>
          {/* Reserve the final message footprint so streaming never moves the avatar or triangle. */}
          <span data-speech-measure="" style={{gridArea:'1 / 1',visibility:'hidden'}}>{message}</span>
          <span ref={text} data-speech-shimmer="static" style={{display:'block',gridArea:'1 / 1',minWidth:0,
            backgroundRepeat:'no-repeat',backgroundSize:'calc(200% + 56px) 100%',
            backgroundPosition:'0 0',backgroundClip:'text',WebkitBackgroundClip:'text'}}>
            <span ref={streamedText} data-speech-stream="complete">{message}</span>
          </span>
        </span>
      </span>
    </span>}
  </span>;
});
