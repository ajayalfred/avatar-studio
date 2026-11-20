(() => {
  const root=document.documentElement;
  function wireSegments(buttons,select) {
    buttons.forEach((button,index)=>{
      button.addEventListener('click',()=>select(button));
      button.addEventListener('keydown',event=>{
        let next;
        if (event.key==='ArrowRight' || event.key==='ArrowDown') next=(index+1)%buttons.length;
        else if (event.key==='ArrowLeft' || event.key==='ArrowUp') next=(index+buttons.length-1)%buttons.length;
        else if (event.key==='Home') next=0;
        else if (event.key==='End') next=buttons.length-1;
        else return;
        event.preventDefault();
        buttons[next].focus();
        select(buttons[next]);
      });
    });
  }
  const themes=Array.from(document.querySelectorAll('[data-theme-choice]'));
  function setTheme(theme) {
    root.dataset.theme=theme;
    themes.forEach(button=>{
      const selected=button.dataset.themeChoice===theme;
      button.setAttribute('aria-checked',String(selected));
      button.tabIndex=selected ? 0 : -1;
    });
  }
  wireSegments(themes,button=>setTheme(button.dataset.themeChoice));
  setTheme('light');

  const demo=document.getElementById('flat-avatar-demo');
  const sizes=Array.from(document.querySelectorAll('[data-avatar-size]'));
  function selectSize(size) {
    demo.style.setProperty('--avatar-size',`${size}px`);
    demo.style.setProperty('--felt-detail',size<64 ? '.55' : size<96 ? '.8' : '1');
    sizes.forEach(button=>{
      const selected=Number(button.dataset.avatarSize)===size;
      button.setAttribute('aria-checked',String(selected));
      button.tabIndex=selected ? 0 : -1;
    });
  }
  wireSegments(sizes,button=>selectSize(Number(button.dataset.avatarSize)));
  selectSize(96);

  const textures=Array.from(document.querySelectorAll('[data-avatar-texture]'));
  function selectTexture(texture) {
    demo.dataset.texture=texture;
    textures.forEach(button=>{
      const selected=button.dataset.avatarTexture===texture;
      button.setAttribute('aria-checked',String(selected));
      button.tabIndex=selected ? 0 : -1;
    });
  }
  wireSegments(textures,button=>selectTexture(button.dataset.avatarTexture));
  selectTexture('flat');

  const eyes=Array.from(document.querySelectorAll('[data-avatar-eyes]'));
  function selectEyes(value) {
    demo.dataset.eyes=value;
    eyes.forEach(button=>{
      const selected=button.dataset.avatarEyes===value;
      button.setAttribute('aria-checked',String(selected));
      button.tabIndex=selected ? 0 : -1;
    });
  }
  wireSegments(eyes,button=>selectEyes(button.dataset.avatarEyes));
  selectEyes('dark');

  const huddleButton=demo.querySelector?.('[data-avatar-huddle]');
  if (huddleButton && typeof window.createHuddleLayout==='function') {
    const huddle=window.createHuddleLayout(demo);
    const viewport=demo.querySelector('.flat-avatar-viewport');
    let huddled=false;
    huddleButton.addEventListener('click',()=>{
      huddled=!huddled;
      huddleButton.setAttribute('aria-pressed',String(huddled));
      if (huddled) {
        selectSize(48);
        viewport.setAttribute('role','region');
        viewport.setAttribute('aria-label','Huddle chat list');
        viewport.setAttribute('tabindex','0');
      } else {
        ['role','aria-label','tabindex'].forEach(attribute=>viewport.removeAttribute(attribute));
      }
      huddle.setEnabled(huddled);
    });
    window.addEventListener('pagehide',event=>{ if (!event.persisted) huddle.destroy(); });
  }
})();
