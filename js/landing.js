// js/landing.js
// HU-16: Landing Page y API de Testimonios

document.addEventListener('DOMContentLoaded', () => {
    cargarTestimonios();
});

async function cargarTestimonios() {
    const contenedor = document.getElementById('contenedor-testimonios');
    
    try {
        const respuesta = await fetch('https://randomuser.me/api/?results=3');
        if (!respuesta.ok) throw new Error('Error al cargar testimonios');
        
        const datos = await respuesta.json();
        
        // Limpiamos contenedor
        contenedor.innerHTML = '';
        
        // Testimonios genéricos para rellenar el diseño
        const testimoniosGen = [
            "¡El mejor lugar para romper mis límites! Los entrenadores son verdaderamente elite.",
            "Increíble ambiente, no es un gimnasio tradicional. Te exigen dar el 100% cada día.",
            "Me encanta la vibra del lugar y la zona de recovery es de otro nivel. Totalmente recomendado."
        ];

        // Iteramos usando .forEach() e interpolación de cadenas para inyectar HTML
        datos.results.forEach((usuario, index) => {
            const tarjetaHTML = `
                <div class="bg-xdark border border-white/10 p-8 rounded-2xl relative transition-all duration-300 hover:border-neon/50 mt-6">
                    <div class="absolute -top-8 left-8">
                        <img src="${usuario.picture.large}" alt="${usuario.name.first}" class="w-16 h-16 rounded-full border-2 border-neon object-cover">
                    </div>
                    <div class="mt-6 text-gray-300 text-sm italic leading-relaxed">
                        "${testimoniosGen[index]}"
                    </div>
                    <div class="mt-6 pt-6 border-t border-white/10 flex items-center justify-between">
                        <span class="font-heading uppercase text-white tracking-wider">${usuario.name.first} ${usuario.name.last}</span>
                        <div class="flex text-neon text-xs">
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                        </div>
                    </div>
                </div>
            `;
            contenedor.innerHTML += tarjetaHTML;
        });
        
    } catch (error) {
        console.error("Error obteniendo testimonios:", error);
        // Manejo de Errores: inyectar mensaje amigable en el DOM
        contenedor.innerHTML = `
            <div class="col-span-1 md:col-span-3 bg-red-900/20 border border-red-500/50 p-6 rounded-xl text-center">
                <p class="text-red-400 font-semibold text-sm">No se pudieron cargar los testimonios en este momento.</p>
            </div>
        `;
    }
}


        // Sedes Data Bank for dynamic switching
        const sedesData = {
            1: {
                name: "XFLY Downtown Central",
                badge: "SEDE CENTRAL",
                desc: "Nuestro cuartel principal de entrenamiento. Cuenta con más de 1200 metros cuadrados útiles, una enorme pista indoor de sprint pavimentada de 40 metros, equipamiento biomecánico Hammer Strength original e hidromasajes de alta potencia.",
                img: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=800",
                horario: "Lunes a Domingo (24 Horas Abierto)",
                capacidad: "Hasta 250 atletas en simultáneo",
                telefono: "+34 910 223 111"
            },
            2: {
                name: "XFLY Warehouse Norte",
                badge: "THE ALMACÉN",
                desc: "Un antiguo hangar industrial rediseñado por completo como un templo bruto de fuerza y cross-training. Espacios amplios con techos de 9 metros, plataformas profesionales de halterofilia y más de 30 metros de racks continuos.",
                img: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=800",
                horario: "Lunes a Domingo (06:00 a 00:00)",
                capacidad: "Hasta 200 atletas en simultáneo",
                telefono: "+34 910 223 222"
            },
            3: {
                name: "XFLY Coast Outdoor (Sur)",
                badge: "PLAYA & FUERZA",
                desc: "Ubicado a primera línea de playa. Cuenta con una gran terraza abierta de 500 metros cuadrados equipada con estructuras de calistenia avanzadas, neumáticos de tractor gigantes, trineos pesados y cuerdas marinas de batalla.",
                img: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=800",
                horario: "Lunes a Sábado (05:00 a 22:00)",
                capacidad: "Hasta 150 atletas en simultáneo",
                telefono: "+34 910 223 333"
            },
            4: {
                name: "XFLY Skyline Este",
                badge: "BUSINESS ROOFTOP",
                desc: "Situado en el piso 12 de un rascacielos financiero con vistas brutales de 360 grados de la ciudad. Equipamiento de cardio inteligente de última generación con pantallas interactivas de simulación virtual y zona de relax zen.",
                img: "https://images.unsplash.com/photo-1518310383802-640c2de311b2?auto=format&fit=crop&q=80&w=800",
                horario: "Lunes a Viernes (06:00 a 23:00)",
                capacidad: "Hasta 120 atletas en simultáneo",
                telefono: "+34 910 223 444"
            },
            5: {
                name: "XFLY Recovery Studio West",
                badge: "RECOVERY LAB SPECIALISTS",
                desc: "Nuestra sede enfocada al bio-hacking físico y regeneración celular. Cuenta con 3 tinas de crioterapia extrema con regulación electrónica de temperatura, saunas de infrarrojo cercano y fisioterapeutas deportivos titulados.",
                img: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=800",
                horario: "Lunes a Sábado (08:00 a 22:00)",
                capacidad: "Hasta 80 atletas en tratamiento simultáneo",
                telefono: "+34 910 223 555"
            }
        };

        // Mobile Menu Toggle
        const mobileMenuBtn = document.getElementById('mobile-menu-btn');
        const mobileMenu = document.getElementById('mobile-menu');

        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });

        // Close mobile menu on clicking any navigation item
        document.querySelectorAll('.mobile-link').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.add('hidden');
            });
        });

        // Interactive Filtering of 8 Classes
        function filterClasses(category) {
            // Update filter button visuals
            const buttons = document.querySelectorAll('.class-filter-btn');
            buttons.forEach(btn => {
                btn.classList.remove('bg-neon', 'text-xdark', 'border-neon');
                btn.classList.add('bg-xgray', 'text-white', 'border-white/10');
            });

            // Set active styles to clicked button
            const activeBtn = event.currentTarget;
            activeBtn.classList.remove('bg-xgray', 'text-white', 'border-white/10');
            activeBtn.classList.add('bg-neon', 'text-xdark', 'border-neon');

            // Filter logic
            const cards = document.querySelectorAll('.class-card');
            cards.forEach(card => {
                const cardCat = card.getAttribute('data-category');
                if (category === 'all' || cardCat === category) {
                    card.classList.remove('hidden');
                    // Simple entrance transition trigger
                    card.style.opacity = '0';
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transition = 'opacity 0.4s ease';
                    }, 50);
                } else {
                    card.classList.add('hidden');
                }
            });
        }

        // Selecting and Rendering Sede Interactive Details
        function selectSede(id) {
            // Remove active style from all tab buttons
            const buttons = document.querySelectorAll('.sede-tab-btn');
            buttons.forEach(btn => {
                btn.classList.remove('active-sede', 'border-l-4', 'border-l-neon');
            });

            // Set active class to current selected button
            const currentBtn = document.getElementById(`btn-sede-${id}`);
            currentBtn.classList.add('active-sede', 'border-l-4', 'border-l-neon');

            // Render details from Data block with micro-animations
            const detailsPanel = document.getElementById('sede-details-panel');
            detailsPanel.style.opacity = '0';
            detailsPanel.style.transform = 'translateY(10px)';
            detailsPanel.style.transition = 'all 0.3s ease';

            setTimeout(() => {
                const data = sedesData[id];
                document.getElementById('sede-img').src = data.img;
                document.getElementById('sede-img').onerror = function() {
                    this.src = `https://placehold.co/800x600/111/fff?text=${encodeURIComponent(data.name)}`;
                };
                document.getElementById('sede-badge').innerText = data.badge;
                document.getElementById('sede-name').innerText = data.name;
                document.getElementById('sede-desc').innerText = data.desc;
                document.getElementById('sede-horario').innerText = data.horario;
                document.getElementById('sede-capacidad').innerText = data.capacidad;
                document.getElementById('sede-telefono').innerText = data.telefono;

                detailsPanel.style.opacity = '1';
                detailsPanel.style.transform = 'translateY(0)';
            }, 300);
        }

        // Custom Calculator logic
        function calculateCustomPrice() {
            const sedesCount = parseInt(document.getElementById('calc-sede').value);
            const extraClasses = document.getElementById('calc-classes').checked;
            const extraRecovery = document.getElementById('calc-recovery').checked;

            // Update range value label
            document.getElementById('calc-sede-val').innerText = sedesCount;

            // Mathematical calculation of dynamic values
            let baseRate = 25; // standard base price per single sede
            
            // Scaled pricing based on selected sedes
            if (sedesCount > 1) {
                baseRate += (sedesCount - 1) * 6; // $6 for each extra sede
            }

            // Add ons rates
            if (extraClasses) baseRate += 10;
            if (extraRecovery) baseRate += 15;

            // Render customized calculation output
            document.getElementById('calc-total-price').innerText = `$${baseRate}`;
        }

        // Prepopulate checkout selectors through interactive buttons
        function openMembershipModal(planName) {
            const selectElement = document.getElementById('form-clase');
            const targetSede = document.getElementById('form-sede');
            
            // Scroll to lead form smoothly
            document.getElementById('contacto-form').scrollIntoView({ behavior: 'smooth' });

            // Display floating toast message
            const modalMsg = `Has seleccionado el plan: ${planName}. Por favor completa el formulario para registrar tu pase libre.`;
            showNotificationToast(modalMsg);
        }

        function selectCustomPlan() {
            const customPrice = document.getElementById('calc-total-price').innerText;
            const sedesCount = document.getElementById('calc-sede').value;
            const extraClasses = document.getElementById('calc-classes').checked ? "Con Clases" : "Sin Clases";
            const extraRecovery = document.getElementById('calc-recovery').checked ? "Con Recovery" : "Sin Recovery";

            document.getElementById('contacto-form').scrollIntoView({ behavior: 'smooth' });
            
            const modalMsg = `Plan personalizado solicitado (${customPrice}/mes con ${sedesCount} sede(s), ${extraClasses} y ${extraRecovery}). Rellena tus datos para reservarlo.`;
            showNotificationToast(modalMsg);
        }

        // Custom alert toast notification alternative (No native alerts allowed)
        function showNotificationToast(message) {
            // Create a small flying toast element
            const toast = document.createElement('div');
            toast.className = "fixed bottom-5 right-5 z-[200] max-w-sm bg-xgray border-l-4 border-l-neon border border-white/10 p-4 rounded-xl shadow-2xl transition-all duration-500 transform translate-y-10 opacity-0 text-xs leading-normal flex items-center gap-3";
            toast.innerHTML = `
                <span class="text-neon text-lg"><i class="fa-solid fa-bell"></i></span>
                <p class="text-white">${message}</p>
            `;
            document.body.appendChild(toast);

            // Trigger animation in
            setTimeout(() => {
                toast.classList.remove('translate-y-10', 'opacity-0');
            }, 100);

            // Auto dismiss toast after 5 seconds
            setTimeout(() => {
                toast.classList.add('translate-y-10', 'opacity-0');
                setTimeout(() => {
                    toast.remove();
                }, 500);
            }, 5500);
        }

        // Form Submit Handler
        function handleLeadSubmit(event) {
            event.preventDefault();
            
            const name = document.getElementById('form-name').value;
            const email = document.getElementById('form-email').value;
            const phone = document.getElementById('form-phone').value;
            const sede = document.getElementById('form-sede').value;
            const clase = document.getElementById('form-clase').value;

            // Generate content inside our Custom Success Modal
            const messageStr = `Felicidades, <strong>${name}</strong>. Tu pase libre temporal de 24 horas para la sede <strong>${sede}</strong> y la clase de <strong>${clase}</strong> ha sido agendado con éxito. Hemos enviado el código QR de acceso prioritario a <strong>${email}</strong>.`;
            
            document.getElementById('modal-msg').innerHTML = messageStr;
            
            // Display Custom Success Modal
            document.getElementById('success-modal').classList.remove('hidden');

            // Reset lead form fields
            document.getElementById('lead-form').reset();
        }

        function closeSuccessModal() {
            document.getElementById('success-modal').classList.add('hidden');
        }

        // Start initialization sequence
        window.onload = function() {
            // Initialize calculator price
            calculateCustomPrice();
        }
    