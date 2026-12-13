/**
 * Keyboard and mouse input controller for Glasswater Ledger.
 * Manages cast aiming, charge/release, bite strike timing, reeling hold, and panel hotkeys.
 */

import { soundEngine } from './audio.js';

export function bindInputHandlers(canvas, state, actions) {
  let holdingAction = false;

  function canControlLake() {
    return !state.paused
      && !state.menuOpen
      && !state.shopOpen
      && !state.albumOpen
      && !state.helpOpen
      && !state.dayEndOpen
      && !state.catchCardOpen;
  }

  function handlePrimaryDown() {
    soundEngine.unlock();
    if (state.catchCardOpen) {
      actions.closeCatchCard();
      return;
    }
    if (!canControlLake()) return;

    holdingAction = true;
    state.isReelingInput = true;
    const phase = state.fight.phase;
    if (phase === 'IDLE') {
      actions.beginCast();
    } else if (phase === 'WAITING' || phase === 'BITE') {
      actions.strikeHook();
    }
  }

  function handlePrimaryUp() {
    holdingAction = false;
    state.isReelingInput = false;
    if (!canControlLake()) return;
    if (state.fight.phase === 'CHARGING') {
      actions.launchCast();
    }
  }

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    state.fight.aimX = e.clientX - rect.left;
    state.fight.aimY = e.clientY - rect.top;
  });

  canvas.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    handlePrimaryDown();
  });

  window.addEventListener('mouseup', (e) => {
    if (e.button !== 0) return;
    if (holdingAction || state.fight.phase === 'CHARGING') {
      handlePrimaryUp();
    }
  });

  // Touch support for mobile / trackpad taps
  canvas.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    if (touch) {
      const rect = canvas.getBoundingClientRect();
      state.fight.aimX = touch.clientX - rect.left;
      state.fight.aimY = touch.clientY - rect.top;
    }
    e.preventDefault();
    handlePrimaryDown();
  }, { passive: false });

  window.addEventListener('touchend', () => {
    if (holdingAction || state.fight.phase === 'CHARGING') {
      handlePrimaryUp();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat && e.code === 'Space') {
      e.preventDefault();
      return;
    }

    if (e.code === 'Space') {
      e.preventDefault();
      handlePrimaryDown();
      return;
    }

    if (e.code === 'Enter' && state.catchCardOpen) {
      actions.closeCatchCard();
      return;
    }

    const key = e.key.toLowerCase();
    if (key === 'b') actions.toggleShop();
    else if (key === 'l') actions.toggleAlbum('album');
    else if (key === 'q') actions.toggleAlbum('quests');
    else if (key === 'h') actions.toggleHelp();
    else if (key === 'm') actions.toggleMute();
    else if (key === 'p' || e.code === 'Escape') actions.handleEscapeOrPause();
    else if (key >= '1' && key <= '6') {
      actions.selectSpotByIndex(Number(key));
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
      handlePrimaryUp();
    }
  });
}
