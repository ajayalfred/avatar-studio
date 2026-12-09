'use client';

import {forwardRef, useEffect, useMemo, useRef} from 'react';
import {PixelOmni} from './PixelOmni.jsx';
import {getArtwork} from './definition.js';
import {actionPixelFrame} from '../../../src/pixel-omni/activities.js';
import {bindSpeechShimmer} from './speech-motion.js';
import {SPEECH_ARROW_PATHS, SPEECH_ARROW_SIZE, SPEECH_ARROW_INSET,
  SPEECH_FONT, SPEECH_RADIUS, SPEECH_PADDING, SPEECH_FONT_SIZE, SPEECH_LINE_HEIGHT, speechVisibleInsets} from './speech-shape.js';

/** The SVG avatar contract stays unchanged; this opt-in composition adds speech. */
export const PixelOmniSpeech = /* @__PURE__ */ forwardRef(function PixelOmniSpeech({
  message = '', messageShimmer = true, messageMaxWidth = 280,
  arrowEdge = 'bottom', arrowPosition = 'start',
  containerClassName, containerStyle,
  size = 48, detail = 16, scene = 'default', active = true, animated = true, ...avatarProps
}, ref) {
  if (!Object.hasOwn(SPEECH_ARROW_PATHS,arrowEdge)) throw new RangeError('Speech arrow edge must be top, right, bottom or left.');
  if (!['start','center','end'].includes(arrowPosition)) throw new RangeError('Speech arrow position must be start, center or end.');
  const text = useRef(null), hasMessage = Boolean(message.trim());
  const shimmer = hasMessage && messageShimmer && active && animated;
  useEffect(() => {
    if (shimmer && text.current) return bindSpeechShimmer(text.current);
  }, [shimmer]);
  const artwork = getArtwork(avatarProps.avatar,detail);
  const insets = useMemo(()=>speechVisibleInsets(avatarProps.avatar,artwork,scene,actionPixelFrame),[avatarProps.avatar,artwork,scene]);
  const vertical = arrowEdge === 'top' || arrowEdge === 'bottom';
  const sizeCss = typeof size === 'number' ? `${size}px` : size;
  const near = vertical ? 'Left' : 'Top', far = vertical ? 'Right' : 'Bottom';
  const cornerSide = arrowPosition === 'start' ? near : far;
  const overhang = `max(0px, calc(${sizeCss} * .5 - ${SPEECH_ARROW_INSET}px))`;
  const gap = `calc(${SPEECH_ARROW_SIZE+2}px - ${sizeCss} * ${insets[{top:'bottom',bottom:'top',left:'right',right:'left'}[arrowEdge]]})`;
  const align = arrowPosition === 'center' ? 'center' : arrowPosition === 'start' ? 'flex-start' : 'flex-end';
  const position = arrowPosition === 'center' ? '50%' : arrowPosition === 'start' ? `${SPEECH_ARROW_INSET}px` : `calc(100% - ${SPEECH_ARROW_INSET}px)`;
  const arrowStyle = vertical
    ? {[arrowEdge === 'top' ? 'bottom' : 'top']:'calc(100% - 1px)',left:position,transform:'translateX(-50%)',width:12,height:6}
    : {[arrowEdge === 'left' ? 'right' : 'left']:'calc(100% - 1px)',top:position,transform:'translateY(-50%)',width:6,height:12};
  const cornerPadding = hasMessage && arrowPosition !== 'center' ? {[`padding${cornerSide}`]:overhang} : {};
  const avatarMargin = hasMessage && arrowPosition !== 'center' ? {[`margin${cornerSide}`]:`calc(-1 * ${overhang})`} : {};
  const maxWidth = typeof messageMaxWidth === 'number' ? `${messageMaxWidth}px` : messageMaxWidth;
  return <span className={containerClassName} data-pixel-speaker="" data-arrow-edge={arrowEdge} data-arrow-position={arrowPosition}
    style={{display:'inline-flex',flexDirection:hasMessage ? {top:'column',bottom:'column-reverse',left:'row',right:'row-reverse'}[arrowEdge] : 'column',
      alignItems:hasMessage ? align : 'center',verticalAlign:'top',boxSizing:'border-box',
      width:'fit-content',maxWidth:'100%',minWidth:0,...cornerPadding,...containerStyle}}>
    <span data-speech-avatar="" style={{position:'relative',zIndex:1,display:'flex',justifyContent:'center',flexShrink:0,...avatarMargin}}>
      <PixelOmni {...avatarProps} size={size} detail={detail} scene={scene} active={active} animated={animated} ref={ref} />
    </span>
    {hasMessage && <span data-pixel-speech="" role="status" aria-live="polite" aria-atomic="true"
      style={{position:'relative',display:'block',[`margin${{top:'Top',bottom:'Bottom',left:'Left',right:'Right'}[arrowEdge]}`]:gap,maxWidth:`min(${maxWidth}, 100%)`,minWidth:0,
        width:'max-content',filter:'drop-shadow(0 5px 12px rgb(0 0 0 / .16))',
        color:'var(--omni-speech-color, #fff)'}}>
      <svg data-speech-arrow="" xmlns="http://www.w3.org/2000/svg" viewBox={vertical ? '0 0 12 6' : '0 0 6 12'} aria-hidden="true" focusable="false"
        shapeRendering="geometricPrecision" style={{position:'absolute',...arrowStyle,
          display:'block',imageRendering:'auto',pointerEvents:'none',overflow:'visible'}}>
        <path d={SPEECH_ARROW_PATHS[arrowEdge]} fill="var(--omni-speech-background, #000)" />
      </svg>
      <span data-speech-body="" style={{display:'block',position:'relative',boxSizing:'border-box',
        padding:SPEECH_PADDING,borderRadius:SPEECH_RADIUS,background:'var(--omni-speech-background, #000)',
        fontFamily:SPEECH_FONT,fontSize:SPEECH_FONT_SIZE,fontWeight:500,lineHeight:`${SPEECH_LINE_HEIGHT}px`,
        textAlign:'start',textTransform:'none',letterSpacing:'normal',whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>
        <span ref={text} data-speech-shimmer="static" style={{display:'block',
          backgroundRepeat:'no-repeat',backgroundSize:'calc(200% + 56px) 100%',
          backgroundPosition:'0 0',backgroundClip:'text',WebkitBackgroundClip:'text'}}>{message}</span>
      </span>
    </span>}
  </span>;
});
