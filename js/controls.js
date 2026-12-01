// Kompyuter (Klaviatura) va Telefon (Touch Swipe + Sensor tugmalar) boshqaruvi
class InputController {
  constructor(handlers) {
    this.handlers = handlers;
    this.touchStartX = 0;
    this.touchStartY = 0;
    this.swiped = false;

    this.bindKeyboard();
    this.bindTouch();
    this.bindButtons();
  }

  bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          this.handlers.onLeft();
          break;
        case 'ArrowRight':
        case 'KeyD':
          this.handlers.onRight();
          break;
        case 'ArrowUp':
        case 'KeyW':
        case 'Space':
          this.handlers.onJump();
          break;
        case 'ArrowDown':
        case 'KeyS':
          this.handlers.onSlide();
          break;
        case 'Escape':
        case 'KeyP':
          this.handlers.onPause();
          break;
      }
    });
  }

  bindTouch() {
    const area = document.getElementById('game-container');
    area.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        this.touchStartX = e.touches[0].clientX;
        this.touchStartY = e.touches[0].clientY;
        this.swiped = false;
      }
    }, { passive: true });

    area.addEventListener('touchmove', (e) => {
      if (this.swiped || e.touches.length === 0) return;
      const dx = e.touches[0].clientX - this.touchStartX;
      const dy = e.touches[0].clientY - this.touchStartY;
      const threshold = 26;

      if (Math.abs(dx) > threshold || Math.abs(dy) > threshold) {
        this.swiped = true;
        if (Math.abs(dx) > Math.abs(dy)) {
          if (dx > 0) this.handlers.onRight();
          else this.handlers.onLeft();
        } else {
          if (dy < 0) this.handlers.onJump();
          else this.handlers.onSlide();
        }
      }
    }, { passive: true });
  }

  bindButtons() {
    const bindBtn = (id, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        fn();
      });
    };

    bindBtn('btn-left', () => this.handlers.onLeft());
    bindBtn('btn-right', () => this.handlers.onRight());
    bindBtn('btn-jump', () => this.handlers.onJump());
    bindBtn('btn-slide', () => this.handlers.onSlide());
  }
}
