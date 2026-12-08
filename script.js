        document.addEventListener('DOMContentLoaded', async () => {
            // 1. Menú móvil accesible
            const menuToggle = document.getElementById('menu-toggle');
            const mobileMenu = document.getElementById('mobile-menu');
            const iconOpen = document.getElementById('icon-open');
            const iconClose = document.getElementById('icon-close');
            const mobileLinks = document.querySelectorAll('.mobile-link');

            function setMenuState(isOpen) {
                menuToggle.setAttribute('aria-expanded', String(isOpen));
                mobileMenu.classList.toggle('hidden', !isOpen);
                iconOpen.classList.toggle('hidden', isOpen);
                iconClose.classList.toggle('hidden', !isOpen);
            }

            if (menuToggle && mobileMenu) {
                menuToggle.addEventListener('click', () => {
                    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
                    setMenuState(!isOpen);
                });

                mobileLinks.forEach(link => {
                    link.addEventListener('click', () => setMenuState(false));
                });
            }

            // 2. Resaltado animado en Ubicación al hacer clic en el enlace del menú
            const ubicacionTriggers = document.querySelectorAll('[data-nav-ubicacion]');
            const ubicacionBanner = document.getElementById('ubicacion-highlight-banner');

            function triggerUbicacionHighlight() {
                if (!ubicacionBanner) return;
                ubicacionBanner.classList.remove('highlight-ubicacion');
                void ubicacionBanner.offsetWidth;
                ubicacionBanner.classList.add('highlight-ubicacion');
            }

            ubicacionTriggers.forEach(btn => {
                btn.addEventListener('click', () => {
                    setTimeout(triggerUbicacionHighlight, 350);
                });
            });

            if (window.location.hash === '#ubicacion') {
                setTimeout(triggerUbicacionHighlight, 400);
            }

            // 3. Carrusel de historias de rescate con flechas ← y → sobre los recuadros
            const track = document.getElementById('carousel-track');
            const prevBtn = document.getElementById('carousel-prev');
            const nextBtn = document.getElementById('carousel-next');
            const dots = document.querySelectorAll('.carousel-dot');
            const storyCounter = document.getElementById('story-counter');
            const totalSlides = dots.length;
            let currentSlide = 0;
            let touchStartX = 0;

            function updateCarousel(index) {
                currentSlide = (index + totalSlides) % totalSlides;
                if (track) {
                    track.style.transform = `translateX(-${currentSlide * 100}%)`;
                }
                if (storyCounter) {
                    storyCounter.textContent = `Historia ${currentSlide + 1} de ${totalSlides}`;
                }
                dots.forEach((dot, i) => {
                    const active = i === currentSlide;
                    dot.setAttribute('aria-current', active ? 'true' : 'false');
                    dot.classList.toggle('w-8', active);
                    dot.classList.toggle('bg-terracotta', active);
                    dot.classList.toggle('w-2.5', !active);
                    dot.classList.toggle('bg-ink/25', !active);
                });
            }

            if (prevBtn && nextBtn && track) {
                prevBtn.addEventListener('click', () => updateCarousel(currentSlide - 1));
                nextBtn.addEventListener('click', () => updateCarousel(currentSlide + 1));

                dots.forEach(dot => {
                    dot.addEventListener('click', () => {
                        const target = Number(dot.dataset.slide || 0);
                        updateCarousel(target);
                    });
                });

                track.addEventListener('touchstart', (e) => {
                    touchStartX = e.changedTouches[0].screenX;
                }, { passive: true });

                track.addEventListener('touchend', (e) => {
                    const deltaX = e.changedTouches[0].screenX - touchStartX;
                    if (Math.abs(deltaX) > 45) {
                        updateCarousel(deltaX < 0 ? currentSlide + 1 : currentSlide - 1);
                    }
                }, { passive: true });
            }

            // 4. Formulario de reporte de abandono con copiado automático para Instagram
            const reportForm = document.getElementById('report-form');
            const feedbackEl = document.getElementById('report-feedback');
            const reportDeleteBtn = document.getElementById('report-delete-btn');
            let reportOpenTimeout = null;

            function copyTextFallback(text) {
                try {
                    const helper = document.createElement('textarea');
                    helper.value = text;
                    helper.setAttribute('readonly', '');
                    helper.style.position = 'fixed';
                    helper.style.opacity = '0';
                    document.body.appendChild(helper);
                    helper.select();
                    const copied = document.execCommand('copy');
                    document.body.removeChild(helper);
                    return copied;
                } catch (err) {
                    return false;
                }
            }

            if (reportForm && feedbackEl && reportDeleteBtn) {
                reportDeleteBtn.addEventListener('click', () => {
                    if (reportOpenTimeout !== null) {
                        window.clearTimeout(reportOpenTimeout);
                        reportOpenTimeout = null;
                    }

                    reportForm.reset();
                    reportDeleteBtn.classList.add('hidden');
                    feedbackEl.className = 'rounded-xl p-4 text-sm border border-sage bg-sage-light text-sage font-medium';
                    feedbackEl.textContent = 'Aviso eliminado del formulario.';
                    feedbackEl.classList.remove('hidden');
                });

                reportForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const locationVal = document.getElementById('report-location').value.trim();
                    const detailsVal = document.getElementById('report-details').value.trim();

                    if (!locationVal || !detailsVal) {
                        if (reportOpenTimeout !== null) {
                            window.clearTimeout(reportOpenTimeout);
                            reportOpenTimeout = null;
                        }
                        reportDeleteBtn.classList.add('hidden');
                        feedbackEl.className = 'rounded-xl p-4 text-sm border border-terracotta bg-terracotta/10 text-terracotta-dark font-medium';
                        feedbackEl.textContent = 'Por favor escribe el lugar y una breve descripción antes de continuar.';
                        feedbackEl.classList.remove('hidden');
                        return;
                    }

                    const preparedMessage = `Aviso comunitario — Festin Peludo\nLugar: ${locationVal}\nSituación: ${detailsVal}`;
                    const copied = copyTextFallback(preparedMessage);
                    const safePreparedMessage = escapeHTML(preparedMessage);

                    feedbackEl.className = 'rounded-xl p-4 text-sm border border-sage bg-sage-light text-ink space-y-2';
                    feedbackEl.innerHTML = `
                        <p class="font-bold text-sage">${copied ? 'Aviso copiado al portapapeles.' : 'Aviso listo para enviar:'}</p>
                        <pre class="whitespace-pre-wrap font-sans text-xs bg-paper-card p-3 rounded-lg border border-ink/15 text-ink">${safePreparedMessage}</pre>
                        <p class="text-xs text-ink-muted">Abriendo Instagram de @festin_peludo para que pegues tu mensaje...</p>
                    `;
                    feedbackEl.classList.remove('hidden');
                    reportDeleteBtn.classList.remove('hidden');

                    if (reportOpenTimeout !== null) {
                        window.clearTimeout(reportOpenTimeout);
                    }
                    reportOpenTimeout = window.setTimeout(() => {
                        reportOpenTimeout = null;
                        window.open('https://www.instagram.com/festin_peludo?cnvx=MXNtbWw2bnlxdGtrcw==', '_blank', 'noopener,noreferrer');
                    }, 900);
                });
            }

            // 5. Base de datos persistente (Firestore + respaldo inmediato en localStorage) para "¡Quiero ayudar!"
            const helpForm = document.getElementById('help-form');
            const helpFeedback = document.getElementById('help-feedback');
            const historyList = document.getElementById('help-history-list');
            const historyCount = document.getElementById('history-count');
            const helpSubmitBtn = document.getElementById('help-submit-btn');

            const STORAGE_KEY = 'festin_peludo_historial_ayudas_v1';

            function loadLocalRecords() {
                try {
                    const raw = localStorage.getItem(STORAGE_KEY);
                    if (!raw) {
                        return [];
                    }
                    const parsed = JSON.parse(raw);
                    if (!Array.isArray(parsed)) {
                        throw new TypeError('El historial guardado no tiene el formato esperado.');
                    }

                    const records = parsed
                        .filter(record => record && typeof record === 'object' && !['seed-1', 'seed-2'].includes(record.id))
                        .map(record => {
                            const savedRecord = { ...record };
                            delete savedRecord.contact;
                            return {
                                ...savedRecord,
                                id: String(savedRecord.id || `reg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`),
                                name: String(savedRecord.name || 'Vecino solidario'),
                                type: String(savedRecord.type || 'Donación de alimento'),
                                notes: String(savedRecord.notes || ''),
                                createdAtMs: Number(savedRecord.createdAtMs) || Date.now(),
                                isCloud: Boolean(savedRecord.isCloud)
                            };
                        });

                    if (records.length !== parsed.length || parsed.some(record => record && Object.prototype.hasOwnProperty.call(record, 'contact'))) {
                        saveLocalRecords(records);
                    }
                    return records;
                } catch (error) {
                    console.warn('No se pudo leer el historial local:', error);
                    return [];
                }
            }

            function saveLocalRecords(records) {
                try {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
                    return true;
                } catch (error) {
                    console.warn('No se pudo guardar el historial en este dispositivo:', error);
                    return false;
                }
            }

            let localRecords = loadLocalRecords();

            function escapeHTML(str) {
                return String(str)
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/"/g, '&quot;')
                    .replace(/'/g, '&#039;');
            }

            function formatRecordDate(record) {
                const ts = record.createdAtMs || Date.now();
                try {
                    return new Intl.DateTimeFormat('es-MX', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    }).format(new Date(ts));
                } catch {
                    return 'Reciente';
                }
            }

            function getBadgeStyle(type) {
                if (type.includes('alimento')) return 'bg-terracotta/15 text-terracotta border-terracotta/30';
                if (type.includes('Adopción')) return 'bg-ochre-light text-ink border-ochre/60';
                if (type.includes('Voluntariado')) return 'bg-sage-light text-sage border-sage/35';
                return 'bg-paper-warm text-ink border-ink/25';
            }

            let db = null;
            let firebaseSdk = null;
            let currentUser = null;
            let useFirestore = false;
            const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

            function renderHistory(records) {
                if (!historyList || !historyCount) return;

                const sorted = [...records].sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
                historyCount.textContent = `${sorted.length} ${sorted.length === 1 ? 'registro' : 'registros'}`;

                if (sorted.length === 0) {
                    historyList.innerHTML = `
                        <div class="p-6 text-center rounded-xl bg-paper border border-dashed border-ink/25 text-sm text-ink-muted">
                            Aún no hay aportaciones registradas. Usa el formulario para agregar la primera.
                        </div>
                    `;
                    return;
                }

                historyList.innerHTML = sorted.map(item => `
                    <article class="p-4 rounded-xl bg-paper border-[1.5px] border-ink/20 hover:border-ink transition-colors">
                        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <div class="flex items-center gap-2.5">
                                <span class="w-7 h-7 rounded-full bg-ink text-paper text-xs font-serif font-bold flex items-center justify-center">
                                    ${escapeHTML(item.name.charAt(0).toUpperCase())}
                                </span>
                                <div>
                                    <strong class="text-sm font-bold text-ink block leading-none">${escapeHTML(item.name)}</strong>
                                </div>
                            </div>
                            <span class="text-[11px] font-semibold text-ink-muted bg-paper-warm px-2.5 py-0.5 rounded-full border border-ink/10">
                                ${escapeHTML(formatRecordDate(item))}
                            </span>
                        </div>
                        <div class="mb-2">
                            <span class="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${getBadgeStyle(item.type)}">
                                ${escapeHTML(item.type)}
                            </span>
                        </div>
                        <p class="text-sm text-ink-muted leading-relaxed">${escapeHTML(item.notes)}</p>
                        ${!item.isCloud || item.userId === currentUser?.uid ? `
                            <div class="mt-3 flex justify-end">
                                <button type="button" data-delete-record="${escapeHTML(item.id)}"
                                    class="text-xs font-semibold text-terracotta hover:text-terracotta-dark underline underline-offset-2 disabled:opacity-50"
                                    aria-label="Eliminar registro de ${escapeHTML(item.name)}" ${item.pending ? 'disabled' : ''}>
                                    Eliminar registro
                                </button>
                            </div>
                        ` : ''}
                    </article>
                `).join('');
            }

            // Render inmediato desde respaldo local mientras conecta Firestore
            renderHistory(localRecords);

            function showHelpFeedback(message, isError = false) {
                if (!helpFeedback) return;
                helpFeedback.className = isError
                    ? 'rounded-xl p-3.5 text-sm border border-terracotta bg-terracotta/10 text-terracotta-dark font-medium'
                    : 'rounded-xl p-3.5 text-sm border border-sage bg-sage-light text-sage font-semibold';
                helpFeedback.textContent = message;
                helpFeedback.classList.remove('hidden');
            }

            // Conexión a Firebase Firestore (cumpliendo reglas estrictas de rutas y auth)
            try {
                if (typeof __firebase_config !== 'undefined' && __firebase_config) {
                    const [appModule, authModule, firestoreModule] = await Promise.all([
                        import('https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js'),
                        import('https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js'),
                        import('https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js')
                    ]);
                    firebaseSdk = { ...appModule, ...authModule, ...firestoreModule };
                    const firebaseConfig = JSON.parse(__firebase_config);
                    const app = firebaseSdk.initializeApp(firebaseConfig);
                    db = firebaseSdk.getFirestore(app);
                    const auth = firebaseSdk.getAuth(app);

                    if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
                        const cred = await firebaseSdk.signInWithCustomToken(auth, __initial_auth_token);
                        currentUser = cred.user;
                    } else {
                        const cred = await firebaseSdk.signInAnonymously(auth);
                        currentUser = cred.user;
                    }

                    firebaseSdk.onAuthStateChanged(auth, (user) => {
                        currentUser = user;
                    });

                    if (currentUser && db) {
                        useFirestore = true;
                        const publicHelpCol = firebaseSdk.collection(db, 'artifacts', appId, 'public', 'data', 'aportaciones_comunidad');

                        firebaseSdk.onSnapshot(
                            publicHelpCol,
                            (snapshot) => {
                                const cloudRecords = [];
                                snapshot.forEach(docSnap => {
                                    const data = docSnap.data();
                                    cloudRecords.push({
                                        id: docSnap.id,
                                        name: data.name || 'Vecino solidario',
                                        type: data.type || 'Donación de alimento',
                                        notes: data.notes || '',
                                        createdAtMs: data.createdAtMs || data.createdAt?.toMillis?.() || Date.now(),
                                        userId: data.userId || '',
                                        isCloud: true
                                    });
                                });
                                const cloudIds = new Set(cloudRecords.map(record => record.id));
                                const localOnlyRecords = localRecords.filter(record => !record.isCloud && !cloudIds.has(record.id));
                                localRecords = [...cloudRecords, ...localOnlyRecords];
                                saveLocalRecords(localRecords);
                                renderHistory(localRecords);
                            },
                            (error) => {
                                console.warn('Usando respaldo local de historial:', error);
                                useFirestore = false;
                                renderHistory(localRecords);
                            }
                        );
                    }
                }
            } catch (err) {
                console.warn('Iniciando historial en modo local persistente:', err);
                useFirestore = false;
            }

            if (historyList) {
                historyList.addEventListener('click', async (event) => {
                    const button = event.target.closest('[data-delete-record]');
                    if (!button) return;

                    const recordId = button.dataset.deleteRecord;
                    const record = localRecords.find(item => item.id === recordId);
                    if (!record || !window.confirm(`¿Eliminar el registro de ${record.name}?`)) return;

                    button.disabled = true;
                    try {
                        if (record.isCloud) {
                            if (!useFirestore || !db || !currentUser || record.userId !== currentUser.uid) {
                                throw new Error('Solo puedes eliminar tus propios registros sincronizados cuando la conexión está disponible.');
                            }
                            const publicHelpCol = firebaseSdk.collection(db, 'artifacts', appId, 'public', 'data', 'aportaciones_comunidad');
                            await firebaseSdk.deleteDoc(firebaseSdk.doc(publicHelpCol, record.id));
                        }

                        localRecords = localRecords.filter(item => item.id !== recordId);
                        const savedLocally = saveLocalRecords(localRecords);
                        renderHistory(localRecords);
                        showHelpFeedback(savedLocally
                            ? 'El registro se eliminó correctamente.'
                            : 'El registro se eliminó de la vista, pero no se pudo actualizar el respaldo de este dispositivo.',
                        !savedLocally);
                    } catch (error) {
                        console.error('No se pudo eliminar el registro:', error);
                        button.disabled = false;
                        showHelpFeedback(error.message || 'No se pudo eliminar el registro. Inténtalo de nuevo.', true);
                    }
                });
            }

            if (helpForm) {
                helpForm.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    const nameVal = document.getElementById('help-name').value.trim();
                    const typeVal = document.getElementById('help-type').value;
                    const notesVal = document.getElementById('help-notes').value.trim();

                    if (!nameVal || !typeVal || !notesVal) {
                        showHelpFeedback('Completa tu nombre, el tipo de apoyo y el detalle.', true);
                        return;
                    }

                    helpSubmitBtn.disabled = true;
                    helpSubmitBtn.textContent = 'Guardando en historial...';

                    const newEntry = {
                        id: `reg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                        name: nameVal,
                        type: typeVal,
                        notes: notesVal,
                        createdAtMs: Date.now(),
                        userId: currentUser?.uid || 'local',
                        isCloud: false,
                        pending: useFirestore
                    };

                    // Guardar inmediatamente en respaldo local y actualizar vista al instante
                    localRecords.unshift(newEntry);
                    const savedLocally = saveLocalRecords(localRecords);
                    renderHistory(localRecords);

                    let savedOnline = false;
                    try {
                        if (useFirestore && db && currentUser) {
                            const publicHelpCol = firebaseSdk.collection(db, 'artifacts', appId, 'public', 'data', 'aportaciones_comunidad');
                            await firebaseSdk.setDoc(firebaseSdk.doc(publicHelpCol, newEntry.id), {
                                ...newEntry,
                                pending: false,
                                createdAt: firebaseSdk.serverTimestamp()
                            });
                            savedOnline = true;
                            newEntry.isCloud = true;
                            newEntry.pending = false;
                        }
                    } catch (error) {
                        console.warn('No se pudo sincronizar el registro con Firestore:', error);
                        newEntry.pending = false;
                    } finally {
                        saveLocalRecords(localRecords);
                        renderHistory(localRecords);
                        helpForm.reset();
                        if (savedOnline) {
                            showHelpFeedback(`Gracias, ${nameVal}. Tu apoyo se registró y sincronizó con la comunidad.`);
                        } else if (savedLocally) {
                            showHelpFeedback(`Gracias, ${nameVal}. Tu apoyo quedó guardado en este dispositivo.`);
                        } else {
                            showHelpFeedback('No se pudo guardar el registro. Revisa el almacenamiento del navegador e inténtalo de nuevo.', true);
                        }
                        helpSubmitBtn.disabled = false;
                        helpSubmitBtn.textContent = 'Guardar en el historial';
                    }
                });
            }

            // 6. Animaciones suaves al hacer scroll
            const reveals = document.querySelectorAll('.reveal');
            if ('IntersectionObserver' in window) {
                const observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('is-visible');
                            observer.unobserve(entry.target);
                        }
                    });
                }, { threshold: 0.12 });

                reveals.forEach(el => observer.observe(el));
            } else {
                reveals.forEach(el => el.classList.add('is-visible'));
            }
            document.documentElement.classList.add('js-enabled');
        });
    