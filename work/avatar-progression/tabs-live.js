const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
    const videos = Array.from(document.querySelectorAll('video.rotation'));
    const playback = document.getElementById('toggle-playback');
    let running = false;
    let selectedTab = 2;
    let playbackRequest = 0;

    function pauseAll() {
      playbackRequest += 1;
      videos.forEach(video => video.pause());
      running = false;
      playback.textContent = 'Play';
    }

    async function playAll(reset = false) {
      if (selectedTab !== 1 || document.hidden) return;
      const request = ++playbackRequest;
      running = true;
      playback.textContent = 'Pause';
      videos.forEach(video => {
        video.muted = true;
        if (reset && video.readyState > 0) video.currentTime = 0;
      });
      const results = await Promise.allSettled(videos.map(video => video.play()));
      if (request !== playbackRequest) return;
      if (selectedTab !== 1 || document.hidden) {
        pauseAll();
        return;
      }
      running = videos.length > 0 && results.some(result => result.status === 'fulfilled');
      playback.textContent = running ? 'Pause' : 'Play';
    }

    function selectTab(index) {
      const changed = index !== selectedTab;
      selectedTab = index;
      tabs.forEach((tab, position) => {
        const active = position === index;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
      });
      if (changed || index !== 1) pauseAll();
      if (window.flatAvatar) {
        if (index === 2 && !document.hidden) window.flatAvatar.activate();
        else window.flatAvatar.deactivate();
      }
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectTab(index));
      tab.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        else return;
        event.preventDefault();
        tabs[next].focus();
        selectTab(next);
      });
    });

    playback.addEventListener('click', () => running ? pauseAll() : playAll());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        pauseAll();
        if (window.flatAvatar) window.flatAvatar.deactivate();
      } else if (selectedTab === 2 && window.flatAvatar) {
        window.flatAvatar.activate();
      }
    });
    selectTab(2);
