/* ==========================================================================
   Biciclismo C.D. - Main Interactive JavaScript
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // 1. Header Sticky & Scroll Effect
  const header = document.querySelector('.header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // 2. Mobile Navigation Menu Toggle
  const mobileToggle = document.querySelector('.mobile-toggle');
  const navMenu = document.querySelector('.nav-menu');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      const icon = mobileToggle.querySelector('i');
      if (icon) {
        if (navMenu.classList.contains('active')) {
          icon.classList.replace('fa-bars', 'fa-xmark');
        } else {
          icon.classList.replace('fa-xmark', 'fa-bars');
        }
      }
    });

    // Close mobile menu when clicking a link
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        const icon = mobileToggle.querySelector('i');
        if (icon) icon.classList.replace('fa-xmark', 'fa-bars');
      });
    });
  }

  // 3. Live Countdown Timer for Next Event
  const targetDate = new Date();
  targetDate.setDate(targetDate.getDate() + 24); // 24 days in the future
  targetDate.setHours(9, 0, 0, 0);

  function updateCountdown() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance > 0) {
      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      const daysEl = document.getElementById('timer-days');
      const hoursEl = document.getElementById('timer-hours');
      const minsEl = document.getElementById('timer-mins');
      const secsEl = document.getElementById('timer-secs');

      if (daysEl) daysEl.innerText = String(days).padStart(2, '0');
      if (hoursEl) hoursEl.innerText = String(hours).padStart(2, '0');
      if (minsEl) minsEl.innerText = String(minutes).padStart(2, '0');
      if (secsEl) secsEl.innerText = String(seconds).padStart(2, '0');
    }
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 4. Riders Category Filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const riderCards = document.querySelectorAll('.rider-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const category = btn.getAttribute('data-filter');

      riderCards.forEach(card => {
        const cardCategory = card.getAttribute('data-category');
        if (category === 'all' || cardCategory === category) {
          card.style.display = 'block';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 200);
        }
      });
    });
  });

  // 5. Hero Logo Video (Silent Seamless Autoplay Loop)
  const heroVideo = document.getElementById('hero-logo-video');
  if (heroVideo) {
    heroVideo.muted = true;
    heroVideo.play().catch(() => {});
  }

  // 5b. Real-Time 3D WebGL Volumetric Kit Turntable (#equipo)
  const kitViewport = document.getElementById('kit-viewport');
  const kitWebglCanvas = document.getElementById('kit-webgl-canvas');
  const kitTurntable = document.getElementById('kit-turntable');
  const kitSlider = document.getElementById('kit-rotation-slider');
  const kitAngleReadout = document.getElementById('kit-angle-readout');
  const kitPerspectiveView = document.getElementById('kit-perspective-view');
  const kitPerspectiveImg = document.getElementById('kit-perspective-img');
  const kitViewButtons = document.querySelectorAll('.kit-view-buttons .kit-btn');
  const kitMiniThumbs = document.querySelectorAll('[data-perspective-trigger]');
  const kitOpenSheetBtn = document.getElementById('kit-open-sheet-btn');

  if (kitViewport) {
    let currentAngle = 0;
    let currentTiltX = 4; // Slight 3D downward camera tilt so the open 3D collar is visible
    let targetAngle = null;
    let targetTiltX = 4;
    let isAutoSpin = true;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartAngle = 0;
    let dragStartTilt = 4;
    let inPerspectiveMode = false;
    let jerseyGroup3D = null;
    let threeRenderer = null;
    let threeScene = null;
    let threeCamera = null;

    const normalizeAngle = (deg) => ((deg % 360) + 360) % 360;

    // Build Three.js Volumetric 3D Cycling Jersey Mesh from KIT3D_DATA
    if (window.THREE && window.KIT3D_DATA && kitWebglCanvas) {
      const { gridW, gridH, depthMap, frontTex, backTex } = window.KIT3D_DATA;

      threeScene = new THREE.Scene();
      const vpRect = kitViewport.getBoundingClientRect();
      const initW = vpRect.width || 520;
      const initH = vpRect.height || 460;

      threeCamera = new THREE.PerspectiveCamera(34, initW / initH, 0.1, 100);
      threeCamera.position.set(0, 0.05, 7.65);
      threeCamera.lookAt(0, 0.05, 0);

      threeRenderer = new THREE.WebGLRenderer({
        canvas: kitWebglCanvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
      threeRenderer.setSize(initW, initH, false);
      threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      threeRenderer.outputEncoding = THREE.sRGBEncoding;

      // Studio 3-Point Lighting + Rim Light for 3D Garment Definition
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.78);
      threeScene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0xfffbeb, 0.62);
      keyLight.position.set(3.5, 4.5, 6.0);
      threeScene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0x93c5fd, 0.28);
      fillLight.position.set(-4.5, 1.0, 4.0);
      threeScene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xfacc15, 0.38);
      rimLight.position.set(0, 4.0, -5.5);
      threeScene.add(rimLight);

      jerseyGroup3D = new THREE.Group();
      threeScene.add(jerseyGroup3D);

      const texLoader = new THREE.TextureLoader();
      const fTexture = texLoader.load(frontTex);
      const bTexture = texLoader.load(backTex);
      fTexture.encoding = THREE.sRGBEncoding;
      bTexture.encoding = THREE.sRGBEncoding;
      fTexture.anisotropy = 4;
      bTexture.anisotropy = 4;

      const depthImg = new Image();
      depthImg.onload = () => {
        const offCanvas = document.createElement('canvas');
        offCanvas.width = gridW;
        offCanvas.height = gridH;
        const ctx = offCanvas.getContext('2d');
        ctx.drawImage(depthImg, 0, 0);
        const pixels = ctx.getImageData(0, 0, gridW, gridH).data;

        const width3D = 3.85;
        const height3D = 4.38;
        const maxDepth3D = 1.42; // Full 3D anatomical chest & back depth

        // Helper to build a shell BufferGeometry with Laplacian boundary smoothing
        const buildShellGeometry = (isFrontShell) => {
          const positions = [];
          const uvs = [];
          const indices = [];
          const isSeamVertex = [];
          const vertMap = new Int32Array(gridW * gridH).fill(-1);
          const gridCoords = [];

          let vCount = 0;
          for (let gy = 0; gy < gridH; gy++) {
            for (let gx = 0; gx < gridW; gx++) {
              const idx = gy * gridW + gx;
              const pOff = idx * 4;
              const rFront = pixels[pOff];
              const gBack = pixels[pOff + 1];
              const aMask = pixels[pOff + 3];

              if (aMask <= 128) continue;

              const uNorm = gx / (gridW - 1);
              const vNorm = gy / (gridH - 1);
              const x = (uNorm - 0.5) * width3D;
              const y = (0.5 - vNorm) * height3D;
              const zVal = isFrontShell
                ? (rFront / 255.0) * maxDepth3D
                : -(gBack / 255.0) * maxDepth3D;

              positions.push(x, y, zVal);

              const uCoord = isFrontShell ? uNorm : (1.0 - uNorm);
              const vCoord = 1.0 - vNorm;
              uvs.push(uCoord, vCoord);

              const onClosedSeam = (rFront === 0 && gBack === 0);
              isSeamVertex.push(onClosedSeam);
              gridCoords.push([gx, gy]);

              vertMap[idx] = vCount++;
            }
          }

          // Smooth staircase/sawtooth boundary vertices along the seam contour (8 passes)
          const seamNeighbors = Array.from({ length: vCount }, () => []);
          const dx8 = [-1, 1, 0, 0, -1, 1, -1, 1];
          const dy8 = [0, 0, -1, 1, -1, -1, 1, 1];
          for (let i = 0; i < vCount; i++) {
            if (!isSeamVertex[i]) continue;
            const [gx, gy] = gridCoords[i];
            for (let d = 0; d < 8; d++) {
              const nx = gx + dx8[d];
              const ny = gy + dy8[d];
              if (nx >= 0 && nx < gridW && ny >= 0 && ny < gridH) {
                const nVert = vertMap[ny * gridW + nx];
                if (nVert !== -1 && isSeamVertex[nVert]) {
                  seamNeighbors[i].push(nVert);
                }
              }
            }
          }

          for (let pass = 0; pass < 8; pass++) {
            const nextPos = positions.slice();
            for (let i = 0; i < vCount; i++) {
              if (!isSeamVertex[i] || seamNeighbors[i].length < 2) continue;
              let sx = positions[i * 3] * 2.0;
              let sy = positions[i * 3 + 1] * 2.0;
              let wSum = 2.0;
              for (const nb of seamNeighbors[i]) {
                sx += positions[nb * 3];
                sy += positions[nb * 3 + 1];
                wSum += 1.0;
              }
              nextPos[i * 3] = sx / wSum;
              nextPos[i * 3 + 1] = sy / wSum;
            }
            for (let i = 0; i < positions.length; i++) positions[i] = nextPos[i];
          }

          // Triangulate grid cells (including 3-vertex boundary triangles for smooth contours)
          const flipWinding = !isFrontShell;

          for (let gy = 0; gy < gridH - 1; gy++) {
            for (let gx = 0; gx < gridW - 1; gx++) {
              const i00 = vertMap[gy * gridW + gx];
              const i10 = vertMap[gy * gridW + (gx + 1)];
              const i01 = vertMap[(gy + 1) * gridW + gx];
              const i11 = vertMap[(gy + 1) * gridW + (gx + 1)];

              const validVerts = [];
              if (i00 !== -1) validVerts.push(i00);
              if (i01 !== -1) validVerts.push(i01);
              if (i11 !== -1) validVerts.push(i11);
              if (i10 !== -1) validVerts.push(i10);

              if (validVerts.length === 4) {
                if (!flipWinding) {
                  indices.push(i00, i01, i10, i10, i01, i11);
                } else {
                  indices.push(i00, i10, i01, i10, i11, i01);
                }
              } else if (validVerts.length === 3) {
                if (!flipWinding) {
                  indices.push(validVerts[0], validVerts[1], validVerts[2]);
                } else {
                  indices.push(validVerts[0], validVerts[2], validVerts[1]);
                }
              }
            }
          }

          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
          geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
          geo.setIndex(indices);
          geo.computeVertexNormals();

          // Align normals along closed seam to horizontal (nx, ny, 0) for seamless cylinder shading
          const normAttr = geo.getAttribute('normal');
          for (let i = 0; i < vCount; i++) {
            if (isSeamVertex[i]) {
              let nx = normAttr.getX(i);
              let ny = normAttr.getY(i);
              const len = Math.hypot(nx, ny);
              if (len > 1e-4) {
                normAttr.setXYZ(i, nx / len, ny / len, 0);
              }
            }
          }
          normAttr.needsUpdate = true;
          return geo;
        };

        // 1. Front Outer Shell
        const frontOuterGeo = buildShellGeometry(true);
        const frontOuterMat = new THREE.MeshStandardMaterial({
          map: fTexture,
          roughness: 0.62,
          metalness: 0.06,
          side: THREE.FrontSide
        });
        jerseyGroup3D.add(new THREE.Mesh(frontOuterGeo, frontOuterMat));

        // 2. Back Outer Shell
        const backOuterGeo = buildShellGeometry(false);
        const backOuterMat = new THREE.MeshStandardMaterial({
          map: bTexture,
          roughness: 0.62,
          metalness: 0.06,
          side: THREE.FrontSide
        });
        jerseyGroup3D.add(new THREE.Mesh(backOuterGeo, backOuterMat));
      };
      depthImg.src = depthMap;

      window.addEventListener('resize', () => {
        if (!threeRenderer || !threeCamera || !kitViewport) return;
        const r = kitViewport.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          threeCamera.aspect = r.width / r.height;
          threeCamera.updateProjectionMatrix();
          threeRenderer.setSize(r.width, r.height, false);
        }
      });
    } else if (kitTurntable) {
      kitTurntable.style.display = 'block';
    }

    const updateTurntableVisuals = (angleDeg, tiltDeg = 4) => {
      const norm = Math.round(normalizeAngle(angleDeg));

      if (jerseyGroup3D) {
        jerseyGroup3D.rotation.y = THREE.MathUtils.degToRad(angleDeg);
        jerseyGroup3D.rotation.x = THREE.MathUtils.degToRad(tiltDeg);
      } else if (kitTurntable) {
        kitTurntable.style.transform = `rotateY(${angleDeg.toFixed(2)}deg)`;
      }

      if (kitSlider && !inPerspectiveMode) {
        kitSlider.value = String(norm);
      }

      if (kitAngleReadout && !inPerspectiveMode) {
        let sideLabel = 'FRONTAL 3D';
        if (norm >= 60 && norm <= 120) sideLabel = 'PERFIL LATERAL 3D';
        else if (norm > 120 && norm < 240) sideLabel = 'ESPALDA 3D';
        else if (norm >= 240 && norm <= 300) sideLabel = 'PERFIL LATERAL 3D';
        kitAngleReadout.innerText = `${norm}° • ${sideLabel}`;
      }
    };

    const exitPerspectiveMode = () => {
      if (inPerspectiveMode) {
        inPerspectiveMode = false;
        if (kitPerspectiveView) kitPerspectiveView.classList.remove('active');
        if (kitWebglCanvas) kitWebglCanvas.style.opacity = '1';
        if (kitTurntable) kitTurntable.style.opacity = '1';
      }
    };

    const setActiveKitButton = (activeBtn) => {
      kitViewButtons.forEach(btn => btn.classList.remove('active'));
      if (activeBtn) activeBtn.classList.add('active');
    };

    // Main animation loop for smooth 360° 3D spin & WebGL rendering
    let clockTime = 0;
    const animateKit360 = () => {
      clockTime += 0.025;
      if (!isDragging && !inPerspectiveMode) {
        if (targetAngle !== null) {
          const diff = targetAngle - currentAngle;
          const diffTilt = targetTiltX - currentTiltX;
          if (Math.abs(diff) < 0.35 && Math.abs(diffTilt) < 0.2) {
            currentAngle = normalizeAngle(targetAngle);
            currentTiltX = targetTiltX;
            targetAngle = null;
          } else {
            currentAngle += diff * 0.12;
            currentTiltX += diffTilt * 0.12;
          }
          updateTurntableVisuals(currentAngle, currentTiltX);
        } else if (isAutoSpin) {
          currentAngle = (currentAngle + 0.5) % 360;
          currentTiltX = 4 + Math.sin(clockTime * 0.7) * 3;
          updateTurntableVisuals(currentAngle, currentTiltX);
        }
      }

      if (jerseyGroup3D) {
        jerseyGroup3D.position.y = 0.16 + Math.sin(clockTime) * 0.035;
      }

      if (threeRenderer && threeScene && threeCamera) {
        threeRenderer.render(threeScene, threeCamera);
      }

      requestAnimationFrame(animateKit360);
    };
    requestAnimationFrame(animateKit360);

    // Pointer drag (mouse & touch) on viewport for 360° Y-rotation + subtle X-tilt
    kitViewport.addEventListener('pointerdown', (e) => {
      exitPerspectiveMode();
      isDragging = true;
      isAutoSpin = false;
      targetAngle = null;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartAngle = currentAngle;
      dragStartTilt = currentTiltX;
      setActiveKitButton(null);
      if (kitViewport.setPointerCapture) {
        try { kitViewport.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });

    kitViewport.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const deltaX = e.clientX - dragStartX;
      const deltaY = e.clientY - dragStartY;
      currentAngle = normalizeAngle(dragStartAngle + deltaX * 0.75);
      currentTiltX = Math.max(-18, Math.min(24, dragStartTilt + deltaY * 0.25));
      updateTurntableVisuals(currentAngle, currentTiltX);
    });

    const endDrag = () => {
      isDragging = false;
    };
    kitViewport.addEventListener('pointerup', endDrag);
    kitViewport.addEventListener('pointercancel', endDrag);

    // Slider input
    if (kitSlider) {
      kitSlider.addEventListener('input', (e) => {
        exitPerspectiveMode();
        isAutoSpin = false;
        targetAngle = null;
        currentAngle = parseFloat(e.target.value) || 0;
        setActiveKitButton(null);
        updateTurntableVisuals(currentAngle, currentTiltX);
      });
    }

    // View control buttons
    kitViewButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.id === 'kit-btn-auto') {
          exitPerspectiveMode();
          targetAngle = null;
          isAutoSpin = !isAutoSpin;
          setActiveKitButton(isAutoSpin ? btn : null);
          return;
        }

        const angleAttr = btn.getAttribute('data-angle');
        const perspectiveSrc = btn.getAttribute('data-perspective');

        if (angleAttr !== null) {
          exitPerspectiveMode();
          isAutoSpin = false;
          currentAngle = normalizeAngle(currentAngle);
          targetAngle = parseFloat(angleAttr);
          targetTiltX = 4;
          setActiveKitButton(btn);
        } else if (perspectiveSrc && kitPerspectiveView && kitPerspectiveImg) {
          isAutoSpin = false;
          targetAngle = null;
          inPerspectiveMode = true;
          kitPerspectiveImg.src = perspectiveSrc;
          if (kitWebglCanvas) kitWebglCanvas.style.opacity = '0';
          if (kitTurntable) kitTurntable.style.opacity = '0';
          kitPerspectiveView.classList.add('active');
          if (kitAngleReadout) {
            kitAngleReadout.innerText = btn.getAttribute('data-label') || 'VISTA 3/4';
          }
          setActiveKitButton(btn);
        }
      });
    });

    // Mini thumbnails on the right card rotate the 3D model to 3/4 angles or show the HD render
    kitMiniThumbs.forEach(thumb => {
      thumb.addEventListener('click', () => {
        const label = thumb.getAttribute('data-label') || '';
        exitPerspectiveMode();
        isAutoSpin = false;
        currentAngle = normalizeAngle(currentAngle);
        targetAngle = label.includes('ESPALDA') ? 215 : 35;
        targetTiltX = 6;
        setActiveKitButton(null);
      });
    });

    // Open full HD design sheet in modal
    if (kitOpenSheetBtn) {
      kitOpenSheetBtn.addEventListener('click', () => {
        const modalEl = document.getElementById('gallery-modal');
        const modalImgEl = document.getElementById('modal-img');
        const modalVideoEl = document.getElementById('modal-video');
        const modalTitleEl = document.getElementById('modal-title');
        const modalCaptionEl = document.getElementById('modal-caption');
        if (!modalEl || !modalImgEl) return;

        if (modalVideoEl) {
          modalVideoEl.pause();
          modalVideoEl.style.display = 'none';
          modalVideoEl.src = '';
        }
        modalImgEl.style.display = 'block';
        modalImgEl.src = kitOpenSheetBtn.getAttribute('data-img') || 'imagenes/equipacion1.jpg';
        if (modalTitleEl) modalTitleEl.innerText = kitOpenSheetBtn.getAttribute('data-title') || 'Equipación Oficial';
        if (modalCaptionEl) modalCaptionEl.innerText = kitOpenSheetBtn.getAttribute('data-caption') || '';
        modalEl.classList.add('active');
        document.body.style.overflow = 'hidden';
      });
    }
  }

  // 6. Gallery Lightbox Modal (Images & Video support)
  const galleryItems = document.querySelectorAll('.gallery-item');
  const modal = document.getElementById('gallery-modal');
  const modalImg = document.getElementById('modal-img');
  const modalVideo = document.getElementById('modal-video');
  const modalTitle = document.getElementById('modal-title');
  const modalCaption = document.getElementById('modal-caption');
  const modalClose = document.querySelector('.modal-close');

  if (modal && modalClose) {
    galleryItems.forEach(item => {
      item.addEventListener('click', () => {
        const videoSrc = item.getAttribute('data-video');
        const img = item.querySelector('img');
        const title = item.getAttribute('data-title') || 'Actividad Biciclismo C.D.';
        const caption = item.getAttribute('data-caption') || 'Salida oficial de montaña en ruta técnica.';

        if (videoSrc && modalVideo) {
          if (modalImg) modalImg.style.display = 'none';
          modalVideo.style.display = 'block';
          modalVideo.src = videoSrc;
          modalVideo.currentTime = 0;
          modalVideo.play().catch(() => {});
        } else if (img && modalImg) {
          if (modalVideo) {
            modalVideo.pause();
            modalVideo.style.display = 'none';
            modalVideo.src = '';
          }
          modalImg.style.display = 'block';
          modalImg.src = img.src;
        }

        if (modalTitle) modalTitle.innerText = title;
        if (modalCaption) modalCaption.innerText = caption;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
      });
    });

    const closeModal = () => {
      modal.classList.remove('active');
      document.body.style.overflow = 'auto';
      if (modalVideo) {
        modalVideo.pause();
        modalVideo.src = '';
        modalVideo.style.display = 'none';
      }
    };

    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  // 6. Contact Form Interactive Handler
  const contactForm = document.getElementById('join-form');
  const alertSuccess = document.getElementById('form-success');

  if (contactForm && alertSuccess) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enviando...';

      setTimeout(() => {
        alertSuccess.style.display = 'block';
        contactForm.reset();
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;

        setTimeout(() => {
          alertSuccess.style.display = 'none';
        }, 6000);
      }, 1200);
    });
  }

  // 7. Scroll Reveal Animation using IntersectionObserver
  const observerOptions = {
    threshold: 0.15
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
      }
    });
  }, observerOptions);

  document.querySelectorAll('.feature-card, .kit-stage-card, .kit-spec-card, .rider-card, .event-card, .sponsor-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(25px)';
    el.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
    observer.observe(el);
  });

  // Global handler for revealed elements
  const styleSheet = document.createElement('style');
  styleSheet.innerText = `
    .revealed {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
  `;
  document.head.appendChild(styleSheet);
});
