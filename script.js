/* =====================================
   GLOBAL STAR CURSOR
===================================== */

const starCursor = document.getElementById("star-cursor");

document.addEventListener("pointermove", (event) => {

    if (!starCursor) return;

    starCursor.style.left = `${event.clientX}px`;
    starCursor.style.top = `${event.clientY}px`;

});

document.addEventListener("pointerleave", () => {

    starCursor.style.opacity = "0";

});

document.addEventListener("pointerenter", () => {

    starCursor.style.opacity = "1";

});

/* =====================================
   STAR CURSOR CLICK EFFECT
===================================== */

document.addEventListener("pointerdown", (event) => {

    if (event.pointerType === "touch") return;

    starCursor?.classList.add("pressed");

    // Create soft golden glow
    const glow = document.createElement("span");

    glow.className = "click-glow";

    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;

    document.body.appendChild(glow);

    setTimeout(() => glow.remove(), 700);


    // Create tiny surrounding sparkles
    for (let i = 0; i < 7; i++) {

        const spark = document.createElement("span");

        spark.className = "click-spark";

        const angle = Math.random() * Math.PI * 2;
        const distance = 12 + Math.random() * 24;

        spark.style.left = `${event.clientX}px`;
        spark.style.top = `${event.clientY}px`;

        spark.style.setProperty(
            "--spark-x",
            `${Math.cos(angle) * distance}px`
        );

        spark.style.setProperty(
            "--spark-y",
            `${Math.sin(angle) * distance}px`
        );

        spark.style.setProperty(
            "--spark-size",
            `${1 + Math.random() * 2}px`
        );

        document.body.appendChild(spark);

        setTimeout(() => spark.remove(), 600);
    }
});

document.addEventListener("pointerup", () => {
    starCursor?.classList.remove("pressed");
});

document.addEventListener("pointercancel", () => {
    starCursor?.classList.remove("pressed");
});

/* =====================================
   1. ELEMENTS
===================================== */

const introScreen = document.getElementById("intro-screen");
const mainScene = document.getElementById("main-scene");

const roomCamera = document.getElementById("room-camera");

const roomLight = document.getElementById("room-light");
const roomDimlight = document.getElementById("room-dimlight");
const roomDark = document.getElementById("room-dark");

const goldenGlow = document.getElementById("golden-glow");

const roomBackground = document.getElementById("room-background");

const contentScene = document.getElementById("content-scene");

/* =====================================
   2. TIMING SETTINGS
===================================== */

const INTRO_DURATION = 1600;

const BRIGHT_ROOM_DURATION = 900;

const DIMMING_DURATION = 8000;

const ZOOM_DURATION = 18000;

const GOLDEN_GLOW_DELAY = 1800;

/* =====================================
   3. HELPER FUNCTIONS
===================================== */

function wait(milliseconds) {
    return new Promise(resolve => {
        setTimeout(resolve, milliseconds);
    });
}

function animateOpacity(element, opacity, duration) {
    return new Promise(resolve => {

        element.style.transition = `opacity ${duration}ms ease-in-out`;
        element.style.opacity = opacity;

        setTimeout(resolve, duration);
    });
}

/* =====================================
   SOUND EFFECT SYSTEM
===================================== */

let sfxAudioContext = null;
let sparkleTimer = null;
let sparkleAmbienceActive = false;

// Initialize audio after the user clicks Open Your Gift
function initializeSFX() {
    if (!sfxAudioContext) {
        sfxAudioContext = new (
            window.AudioContext || window.webkitAudioContext
        )();
    }

    if (sfxAudioContext.state === "suspended") {
        sfxAudioContext.resume();
    }
}


// Create a short synthesized tone
function playTone(
    frequency,
    duration = 0.5,
    volume = 0.1,
    type = "sine",
    endFrequency = null
) {
    if (!sfxAudioContext) return;

    const ctx = sfxAudioContext;
    const now = ctx.currentTime;

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);

    if (endFrequency) {
        oscillator.frequency.exponentialRampToValueAtTime(
            endFrequency,
            now + duration
        );
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        now + duration
    );

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(now);
    oscillator.stop(now + duration);
}


// Gentle magical sparkle
function playSparkle() {
    playTone(1400, 0.35, 0.045, "sine", 2100);

    setTimeout(() => {
        playTone(1900, 0.45, 0.025, "sine", 2500);
    }, 80);
}


// Soft glass chime
function playChime() {
    playTone(880, 0.8, 0.07, "sine");
    playTone(1320, 1.0, 0.045, "sine");

    setTimeout(() => {
        playTone(1760, 0.9, 0.035, "sine");
    }, 100);
}


// Gentle magical whoosh
function playMagicalWhoosh() {
    playTone(350, 1.0, 0.035, "sine", 1100);

    setTimeout(() => {
        playTone(1200, 0.8, 0.025, "sine", 1800);
    }, 250);
}


// Footstep sound
function playFootstep(isMouse = false) {
    if (!sfxAudioContext) return;

    const ctx = sfxAudioContext;
    const now = ctx.currentTime;

    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = "sine";

    const frequency = isMouse ? 190 : 110;
    const volume = isMouse ? 0.035 : 0.065;

    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(
        45,
        now + 0.12
    );

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        now + 0.14
    );

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.15);
}


// Repeat footsteps during walking animation
function startFootsteps(interval, isMouse = false) {
    playFootstep(isMouse);

    return setInterval(() => {
        playFootstep(isMouse);
    }, interval);
}


// Stop footsteps
function stopFootsteps(timer) {
    clearInterval(timer);
}


// Gift opening sound
function playGiftOpening() {
    playTone(330, 0.35, 0.055, "sine", 520);

    setTimeout(() => {
        playChime();
        playSparkle();
    }, 180);
}


/* =====================================
   CRYSTAL STAR SOUND SYSTEM
===================================== */

// Individual crystal bell
function playCrystalBellSFX(
    frequency = 1500,
    volume = 0.025,
    duration = 1.5
) {
    if (!sfxAudioContext) return;

    const ctx = sfxAudioContext;
    const now = ctx.currentTime;

    const partials = [
        { ratio: 1, gain: 1 },
        { ratio: 2.01, gain: 0.3 },
        { ratio: 2.76, gain: 0.12 }
    ];

    partials.forEach(partial => {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value =
            frequency * partial.ratio;

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(
            volume * partial.gain,
            now + 0.01
        );

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            now + duration
        );

        oscillator.connect(gain);
        gain.connect(ctx.destination);

        oscillator.start(now);
        oscillator.stop(now + duration);
    });
}


// Stars appearing
function playStarsEmerging() {
    playCrystalBellSFX(1046, 0.035, 1.8);

    setTimeout(() => {
        playCrystalBellSFX(1568, 0.025, 2);
    }, 250);
}


// Stars traveling
function playStarsTraveling() {
    playMagicalWhoosh();

    playCrystalBellSFX(1760, 0.025, 2);

    setTimeout(() => {
        playCrystalBellSFX(2093, 0.018, 2.2);
    }, 300);
}


// Star bubble burst
function playStarBurst() {
    playCrystalBellSFX(1318, 0.045, 1.1);

    setTimeout(() => {
        playCrystalBellSFX(1760, 0.035, 1.5);
    }, 100);

    setTimeout(() => {
        playCrystalBellSFX(2217, 0.025, 1.8);
    }, 220);

    setTimeout(() => {
        playCrystalBellSFX(2637, 0.015, 2);
    }, 350);
}


// Random ambient sparkles
function startSparkleAmbience() {
    if (sparkleAmbienceActive) return;

    sparkleAmbienceActive = true;

    function scheduleSparkle() {
        if (!sparkleAmbienceActive) return;

        const delay = 1200 + Math.random() * 2200;

        sparkleTimer = setTimeout(() => {

            const frequency =
                1300 + Math.random() * 1300;

            playCrystalBellSFX(
                frequency,
                0.012 + Math.random() * 0.012,
                1.5 + Math.random()
            );

            scheduleSparkle();

        }, delay);
    }

    scheduleSparkle();
}


// Stop ambient sparkles
function stopSparkleAmbience() {
    sparkleAmbienceActive = false;

    if (sparkleTimer) {
        clearTimeout(sparkleTimer);
        sparkleTimer = null;
    }
}


/* =====================================
   GLOBAL BUTTON CLICK SOUND
   Capture All Interactive Buttons
===================================== */

function playButtonClick() {
    if (!sfxAudioContext) return;

    playCrystalBellSFX(1480, 0.025, 0.65);

    setTimeout(() => {
        playCrystalBellSFX(1976, 0.012, 0.8);
    }, 45);
}


// Detect interactive elements
function isInteractiveElement(target) {
    if (!(target instanceof Element)) return false;

    return target.closest(`
        button,
        [role="button"],
        a[href],
        input[type="button"],
        input[type="submit"],
        input[type="reset"],
        [data-click-sound]
    `);
}


// Unlock audio when the user begins interacting
document.addEventListener("pointerdown", (event) => {

    if (!isInteractiveElement(event.target)) return;

    initializeSFX();

}, true);


// Play sound on every interactive button click
document.addEventListener("click", (event) => {

    const interactiveElement = isInteractiveElement(event.target);

    if (!interactiveElement) return;

    if (
        interactiveElement.disabled ||
        interactiveElement.getAttribute("aria-disabled") === "true"
    ) {
        return;
    }

    if (interactiveElement.dataset.clickSound === "paper") {
        playPaperSound();
        return;
    }

    playButtonClick();

}, true);


/* =====================================
   JOURNAL PAGE TURN SOUND
   Soft Paper Flip
===================================== */


function playPaperSound() {
    if (!sfxAudioContext) return;

    const ctx = sfxAudioContext;
    const now = ctx.currentTime;

    // สร้างเสียงเสียดสีกระดาษ
    const duration = 0.65;
    const length = Math.floor(ctx.sampleRate * duration);

    const buffer = ctx.createBuffer(
        1,
        length,
        ctx.sampleRate
    );

    const data = buffer.getChannelData(0);

    // เสียงสัมผัสที่ไม่สม่ำเสมอ
    let last = 0;

    for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        last = last * 0.82 + white * 0.18;
        data[i] = last;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    // เน้นผิวสัมผัสของกระดาษ
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 0.7;

    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.linearRampToValueAtTime(
        3800,
        now + 0.28
    );
    filter.frequency.linearRampToValueAtTime(
        1700,
        now + 0.58
    );

    // ควบคุมเสียงให้คล้ายการยกและพลิกแผ่นกระดาษ
    const gain = ctx.createGain();

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.0001, now + 0.04);
    gain.gain.linearRampToValueAtTime(0.018, now + 0.13);
    gain.gain.linearRampToValueAtTime(0.026, now + 0.28);
    gain.gain.linearRampToValueAtTime(0.009, now + 0.43);
    gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + duration
    );

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    source.start(now);
    source.stop(now + duration);
}


/* =====================================
   4. SHOW INTRO
===================================== */

// Prevent duplicate animation starts
let experienceStarted = false;


function waitForAnimation(element, animationName) {
    return new Promise(resolve => {

        function handleAnimationEnd(event) {
            if (
                event.target === element &&
                event.animationName === animationName
            ) {
                element.removeEventListener(
                    "animationend",
                    handleAnimationEnd
                );

                resolve();
            }
        }

        element.addEventListener(
            "animationend",
            handleAnimationEnd
        );
    });
}


async function startExperience() {

    // Prevent accidental duplicate starts
    if (experienceStarted) return;

    experienceStarted = true;
    openGiftButton.disabled = true;


    const christmasIntroScene =
        document.getElementById("christmas-intro-scene");

    const introPig =
        document.getElementById("intro-pig");

    const introMouse =
        document.getElementById("intro-mouse");

    const introRadioStar =
        document.getElementById("intro-radio-star");

    const introBooksStar =
        document.getElementById("intro-books-star");

    const introStars =
        document.getElementById("intro-stars");

    const introMessage =
        document.getElementById("christmas-message");


    // =================================
    // RESET INTRO ANIMATION
    // =================================

    // Reset character images
    introPig.src = "Rendered Images/pig-1-art.PNG";

    // Remove previous animation classes
    introPig.classList.remove("is-walking");
    introMouse.classList.remove("is-approaching");

    // Reset star animations
    introRadioStar.classList.remove(
        "is-emerging",
        "is-traveling"
    );

    introBooksStar.classList.remove(
        "is-emerging",
        "is-traveling"
    );

    // Force browser to apply the reset
    void introPig.offsetWidth;
    void introMouse.offsetWidth;
    void introStars.offsetWidth;

    // Show intro scene
    christmasIntroScene.classList.remove("hidden");

    // Allow browser to render initial state
    await wait(100);


    // =================================
    // SCENE 1: CHRISTMAS INTRO
    // =================================

    // 1. Pig walks into the room
   const pigAnimation = waitForAnimation(
    introPig,
    "pig-walk-in"
);

const pigFootsteps = startFootsteps(500, false);

introPig.classList.add("is-walking");

await pigAnimation;

stopFootsteps(pigFootsteps);


const mouseAnimation = waitForAnimation(
    introMouse,
    "mouse-approach"
);

const mouseFootsteps = startFootsteps(350, true);

introMouse.classList.add("is-approaching");

await mouseAnimation;

stopFootsteps(mouseFootsteps);


    // 3. Both characters pause
    await wait(1000);


   // 4. Open the gift box
    playGiftOpening();

    introPig.src = "Rendered Images/pig-2-art.png";

    await wait(1500);


    // 5. Stars emerge
    introRadioStar.classList.add("is-emerging");
    introBooksStar.classList.add("is-emerging");

    playStarsEmerging();
 
    await wait(2000);


   // 6. Stars travel toward the window
   introRadioStar.classList.remove("is-emerging");
   introBooksStar.classList.remove("is-emerging");

   introRadioStar.classList.add("is-traveling");
   introBooksStar.classList.add("is-traveling");

  // Start the sound in the next animation frame
   requestAnimationFrame(() => {
   playStarsTraveling();
});

await wait(4500);


    // =================================
    // SCENE 2: STARRY SKY
    // =================================

    introScreen.appendChild(introStars);

    christmasIntroScene.classList.add("hidden");
    introScreen.classList.remove("hidden");

    createGoldenStardust();
    startSparkleAmbience();

    // Remove previous scene animations
    introRadioStar.classList.remove(
        "is-emerging",
        "is-traveling"
    );

    introBooksStar.classList.remove(
        "is-emerging",
        "is-traveling"
    );

    // Start sky travel
    introRadioStar.classList.add("is-sky-traveling");
    introBooksStar.classList.add("is-sky-traveling");

    // Stars travel first
    await wait(800);

    // Merry Christmas appears letter by letter
    introMessage.classList.add("is-visible");

    // Total sky scene duration: 8 seconds
    await wait(6200);


    // =================================
    // SCENE 3: MAIN CHRISTMAS ROOM
    // =================================

    introScreen.classList.add("hidden");

    mainScene.classList.remove("hidden");
    mainScene.style.opacity = 0;

    await wait(100);

    mainScene.style.opacity = 1;

    await wait(2200);

    await startChristmasRoom();
}


// =================================
// WELCOME SCREEN BUTTON
// =================================

const openGiftButton =
    document.getElementById("open-gift-button");

openGiftButton.addEventListener("click", () => {

    if (experienceStarted) return;

    const welcomeScene =
        document.getElementById("welcome-scene");

    const newYearScene =
        document.getElementById("new-year-bonus-scene");

    welcomeScene.classList.add("hidden");

    // Remove the static New Year backdrop
    newYearScene.classList.add("is-starting");
    newYearScene.classList.add("hidden");

    // Initialize sound system
    initializeSFX();

    // Start the original Christmas experience
    startExperience();
});


/* ================================
   GENERATE GOLDEN STARDUST
================================ */

function createGoldenStardust() {

    const container = document.getElementById("golden-stardust");

    if (!container || container.children.length > 0) return;

    const particleCount = 90;

    for (let i = 0; i < particleCount; i++) {

        const particle = document.createElement("span");

        particle.classList.add("golden-particle");

        const size = Math.random() * 2 + 1;

        const duration = Math.random() * 3 + 2;

        const delay = Math.random() * 5;

        const opacity = Math.random() * 0.45 + 0.45;

        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;

        particle.style.setProperty("--particle-size", `${size}px`);
        particle.style.setProperty("--twinkle-duration", `${duration}s`);
        particle.style.setProperty("--twinkle-delay", `${delay}s`);
        particle.style.setProperty("--particle-opacity", opacity);

        container.appendChild(particle);

    }

}

// ================================
// BUBBLE INTRO
// ================================

const bubbles = [
    document.getElementById("radio-bubble"),
    document.getElementById("books-bubble"),
];

async function showBubbles() {

    // Both stars begin their journey together
    bubbles.forEach((bubble, index) => {
        if (!bubble) {
            console.error("Bubble not found:", index);
            return;
        }

        // Prevent duplicate arrival states
        bubble.classList.remove("is-arrived");

        // Start the journey animation
        bubble.classList.add("is-visible");
    });

    // Wait until the full 18-second journey is complete
    await wait(18000);

    // Lock both stars at their final positions
    bubbles.forEach((bubble) => {
        if (!bubble) return;

        bubble.classList.remove("is-visible");
        bubble.classList.add("is-arrived");
    });

    // Only activate after the journey has finished
    activateRadioBubble();
}


/* =====================================
   5. CHRISTMAS ROOM
===================================== */

async function startChristmasRoom() {
    roomLight.style.opacity = 1;
    roomDimlight.style.opacity = 0;
    roomDark.style.opacity = 0;
    goldenGlow.style.opacity = 0;

    roomCamera.style.transition = "none";
    roomCamera.style.transform = "scale(1)";

    await wait(BRIGHT_ROOM_DURATION);

    const zoomPromise = zoomTowardsTree();
    const lightPromise = dimChristmasRoom();

    // Stars begin arriving while the camera zooms
    // and the room lighting changes.
    const bubblesPromise = showBubbles();

    await wait(GOLDEN_GLOW_DELAY);

    goldenGlow.style.opacity = 1;

    await Promise.all([
        zoomPromise,
        lightPromise,
        bubblesPromise
    ]);

    roomCamera.style.transition = "none";
}

/* =====================================
   6. GRADUAL LIGHT TRANSITION
===================================== */

async function dimChristmasRoom() {

    // จากห้องสว่างเป็นห้องแสงสลัว
    await Promise.all([
        animateOpacity(
            roomLight,
            0,
            DIMMING_DURATION / 2
        ),

        animateOpacity(
            roomDimlight,
            1,
            DIMMING_DURATION / 2
        )
    ]);

    // จากแสงสลัวเป็นห้องมืด
    await Promise.all([
        animateOpacity(
            roomDimlight,
            0,
            DIMMING_DURATION / 2
        ),

        animateOpacity(
            roomDark,
            1,
            DIMMING_DURATION / 2
        )
    ]);

}

/* =====================================
   7. CAMERA ZOOM
===================================== */

async function zoomTowardsTree() {

    const ZOOM_DURATION = 18000;

    roomCamera.style.transition =
        `transform ${ZOOM_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1)`;

    // ซูม 150% และเลื่อนมุมมองขึ้น
    roomCamera.style.transform =
        "scale(1.5) translateY(12%)";

    await wait(ZOOM_DURATION);

    roomCamera.style.transition = "none";
}

/* =====================================
   8. START
===================================== */


/* =====================================
   9. RADIO BUBBLE
===================================== */

const radioBubble = document.getElementById("radio-bubble");

let radioHasBurst = false;


function activateRadioBubble() {

    if (!radioBubble || radioHasBurst) return;

    radioBubble.classList.add("is-active");
}


radioBubble.addEventListener("click", async () => {

    if (
        !radioBubble.classList.contains("is-active") ||
        radioHasBurst
    ) {
        return;
    }

    radioHasBurst = true;

    customCursor?.classList.remove("visible");

    radioBubble.classList.remove("is-active");
    radioBubble.classList.add("is-bursting");

    playStarBurst();
    stopSparkleAmbience();

    await wait(900);

    radioBubble.style.visibility = "hidden";
    radioBubble.style.pointerEvents = "none";

    openRadioStation();
});

const customCursor = document.getElementById("custom-cursor");

document.addEventListener("pointermove", (event) => {

    if (!customCursor || !radioBubble) return;

    const rect = radioBubble.getBoundingClientRect();

    const isOverRadio =
        radioBubble.classList.contains("is-active") &&
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

    if (isOverRadio) {
        customCursor.style.left = `${event.clientX}px`;
        customCursor.style.top = `${event.clientY}px`;
        customCursor.classList.add("visible");
    } else {
        customCursor.classList.remove("visible");
    }
});

async function openRadioStation() {
    const radioOverlay = document.getElementById("radio-transition-overlay");
    const radioStation = document.getElementById("radio-station");

    // Fade out the Christmas room
    radioOverlay.classList.add("is-active");
    await wait(3000);

    // Switch scenes while the screen is black
    mainScene.classList.add("hidden");
    contentScene.classList.remove("hidden");

    // Prepare the radio scene
    await wait(200);

    // Fade in the radio station
    radioStation.classList.add("is-visible");

    // Fade away the black overlay
    radioOverlay.classList.remove("is-active");
}


// ===================================
// RADIO STATION - STATION 1
// ===================================

const radioAudio = document.getElementById("radio-audio");
const radioActionButton = document.getElementById("radio-action-button");

const station1Subtitles = [
    {
        start: 3,
        end: 4,
        en: "Hello… um, hi!",
        th: "ฮัลโหล… เอ่อ ดีน้า!"
    },
    {
        start: 5,
        end: 7,
        en: "Can you hear me? I hope this is working.",
        th: "เธอได้ยินเค้าไหม หวังว่าทุกอย่างจะใช้ได้นะ"
    },
    {
        start: 8,
        end: 10,
        en: "Well, welcome to this tiny radio station.",
        th: "ยินดีต้อนรับเข้าสู่สถานีวิทยุเล็ก ๆ แห่งนี้นะคะ"
    },
    {
        start: 11,
        end: 15,
        en: "Broadcasting all the way from Thailand, across the sea, to you in New Zealand.",
        th: "ส่งสัญญาณตรงจากประเทศไทย ข้ามทะเลไปหาเธอที่นิวซีแลนด์เลย"
    },
    {
        start: 16,
        end: 20,
        en: "It’s a little strange thinking that we’re listening to the same little broadcast",
        th: "มันก็แปลกดีนะที่เราสองคนกำลังฟังรายการเดียวกัน"
    },
    {
        start: 21,
        end: 26,
        en: "from two different corners of the world, but somehow, I think that’s rather lovely.",
        th: "ทั้งที่อยู่กันคนละมุมโลก แต่ไม่รู้ทำไม เค้ากลับรู้สึกว่ามันเป็นเรื่องที่น่ารักมากเลย"
    },
    {
        start: 27,
        end: 31,
        en: "Anyway, it’s Christmas! And I don’t think I’ve ever been this excited about it before.",
        th: "ยังไงก็เถอะ นี่คริสต์มาสแล้วน้า ! เค้าไม่คิดเลยว่าตัวเองจะตื่นเต้นกับเทศกาลนี้ได้มากขนาดนี้"
    },
    {
        start: 32,
        end: 39,
        en: "This is our very first Christmas together, and even though we’re spending it in two different places,",
        th: "นี่เป็นคริสต์มาสครั้งแรกของเราสองคนด้วยล่ะ ถึงจะต้องใช้เวลาในเทศกาลนี้กันคนละที่ก็ตาม"
    },
    {
        start: 39,
        end: 42,
        en: "I’m really happy that I get to share a little piece of it with you.",
        th: "แต่เค้าก็ดีใจมากนะ ที่ได้แบ่งปันช่วงเวลาเล็ก ๆ ของเทศกาลนี้กับเธอ"
    },
    {
        start: 43,
        end: 45,
        en: "I wish I could reach through this little broadcast",
        th: "เค้าอยากจะยื่นมือผ่านรายการวิทยุเล็ก ๆ นี้"
    },
    {
        start: 46,
        end: 49,
        en: "and bring some of that Christmas atmosphere right to where you are.",
        th: "แล้วส่งบรรยากาศคริสต์มาสไปให้เธอถึงตรงนั้นจัง"
    },
    {
        start: 50,
        end: 53,
        en: "But I suppose this tiny radio station will have to do for now.",
        th: "แต่ตอนนี้คงต้องฝากความรู้สึกทั้งหมดไว้กับสถานีวิทยุเล็ก ๆ แห่งนี้ไปก่อนแล้วล่ะ"
    },
    {
        start: 54,
        end: 58,
        en: "And speaking of Christmas… I’ve picked out a little something for you.",
        th: "พอพูดถึงคริสต์มาสแล้ว… เค้ามีของขวัญเล็ก ๆ น้อย ๆ เตรียมไว้ให้เธอด้วยนะคะ"
    },
    {
        start: 59,
        end: 63,
        en: "So, if you’re ready, let’s tune in to the next frequency.",
        th: "ถ้าเธอพร้อมแล้ว เราลองเปลี่ยนไปฟังคลื่นถัดไปกันเลยดีกว่าค่ะ"
    },
    {
        start: 64,
        end: 66,
        en: "There’s a Christmas song waiting for you there.",
        th: "มีเพลงคริสต์มาสรอเธออยู่ที่นั่นด้วยน้า"
    },
    {
        start: 67,
        end: 74,
        en: "Until then, this is your tiny station in Thailand, signing off for now. See you on the next frequency!",
        th: "และนี่ก็คือสถานีเล็ก ๆ ของเธอจากประเทศไทย ที่ต้องขอลาไปก่อน แล้วพบกันใหม่ในคลื่นถัดไปนะ !"
    }
];

const station2Subtitles = [
    { start: 5, end: 8, en: "Greeting cards have all been sent", th: "การ์ดอวยพรคริสต์มาสถูกส่งออกไปหมดแล้ว" },
    { start: 9, end: 12, en: "The Christmas rush is through", th: "ความวุ่นวายในการเตรียมคริสต์มาสก็ผ่านพ้นไปแล้ว" },
    { start: 13, end: 17, en: "But I still have one wish to make", th: "แต่เค้ายังมีคำอธิษฐานอีกหนึ่งข้อที่อยากจะขอ" },
    { start: 18, end: 24, en: "A special one for you", th: "เป็นคำอธิษฐานพิเศษที่เค้าอยากขอให้เธอ" },
    { start: 25, end: 30, en: "Merry Christmas, darling", th: "สุขสันต์วันคริสต์มาสนะ ที่รัก" },
    { start: 31, end: 35, en: "We're apart, that's true", th: "แม้เราจะอยู่ห่างกันจริง ๆ" },
    { start: 36, end: 41, en: "But I can dream and in my dreams", th: "แต่เค้ายังมีความฝัน และในความฝันเหล่านั้น" },
    { start: 42, end: 47, en: "I'm Christmasing with you", th: "เค้าได้ใช้เวลาคริสต์มาสอยู่เคียงข้างเธอ" },
    { start: 48, end: 53, en: "Holidays are joyful", th: "เทศกาลวันหยุดเต็มไปด้วยความสุข" },
    { start: 54, end: 58, en: "There's always something new", th: "มีสิ่งใหม่ ๆ ให้ได้พบเจออยู่เสมอ" },
    { start: 59, end: 64, en: "But every day's a holiday", th: "แต่ทุก ๆ วันกลับกลายเป็นวันพิเศษ" },
    { start: 65, end: 70, en: "When I'm near to you", th: "เมื่อเค้าได้อยู่ใกล้เธอ" },
    { start: 71, end: 76, en: "The lights on my tree, I wish you could see", th: "เค้าอยากให้เธอได้เห็นแสงไฟบนต้นคริสต์มาสของเค้าจัง" },
    { start: 77, end: 82, en: "I wish it every day", th: "เค้าเฝ้าปรารถนาเช่นนั้นทุกวัน" },
    { start: 83, end: 88, en: "Logs on the fire fill me with desire", th: "เปลวไฟที่ลุกโชนในเตาผิงยิ่งทำให้หัวใจเค้าโหยหา" },
    { start: 89, end: 93, en: "To see you and to say", th: "อยากพบเธอเหลือเกิน เพื่อจะได้บอกว่า" },
    { start: 94, end: 100, en: "That I wish you Merry Christmas", th: "เค้าขอให้เธอมีความสุขในวันคริสต์มาส" },
    { start: 101, end: 105, en: "Happy new year too", th: "และมีความสุขตลอดปีใหม่ด้วยนะ" },
    { start: 106, end: 112, en: "I've just one wish on this Christmas Eve", th: "ในค่ำคืนก่อนวันคริสต์มาสนี้ เค้ามีเพียงคำอธิษฐานเดียว" },
    { start: 113, end: 118, en: "I wish I were with you", th: "เค้าเพียงปรารถนาว่าตอนนี้จะได้อยู่กับเธอ" },

    // Instrumental section: 01:59–02:09 ไม่มีซับ

    { start: 129, end: 135, en: "Logs on the fire fill me with desire", th: "เปลวไฟที่ลุกโชนในเตาผิงยิ่งทำให้หัวใจเค้าโหยหา" },
    { start: 136, end: 139, en: "To see you and to say", th: "อยากพบเธอเหลือเกิน เพื่อจะได้บอกว่า" },
    { start: 140, end: 147, en: "That I wish you Merry Christmas", th: "เค้าขอให้เธอมีความสุขในวันคริสต์มาส" },
    { start: 148, end: 152, en: "Happy new year too", th: "และมีความสุขตลอดปีใหม่ด้วยนะ" },
    { start: 153, end: 158, en: "I've just one wish on this Christmas Eve", th: "ในค่ำคืนก่อนวันคริสต์มาสนี้ เค้ามีเพียงคำอธิษฐานเดียว" },
    { start: 159, end: 165, en: "I wish I were with you", th: "เค้าเพียงปรารถนาว่าตอนนี้จะได้อยู่กับเธอ" },
    { start: 166, end: 170, en: "I wish I were with you", th: "เค้าอยากอยู่เคียงข้างเธอเหลือเกิน" },
    { start: 171, end: 175, en: "Merry, Merry, Merry Christmas", th: "สุขสันต์ สุขสันต์ สุขสันต์วันคริสต์มาส" },
    { start: 176, end: 186, en: "Merry Christmas, darling", th: "สุขสันต์วันคริสต์มาสนะ ที่รัก" }

    // Instrumental ending: 03:07–03:09 ไม่มีซับ
];

// Display subtitles according to audio time

let subtitleHideTimeout = null;

// Display subtitles according to audio time
function updateRadioSubtitles() {
    const currentTime = currentStationNumber === 2
        ? radioAudio.currentTime + 1.2
        : radioAudio.currentTime;

    const englishLine = document.getElementById("subtitle-english");
    const thaiLine = document.getElementById("subtitle-thai");

    if (currentStationNumber === 3) {
        hideRadioSubtitles();
        return;
    }

    const subtitles = currentStationNumber === 1
        ? station1Subtitles
        : station2Subtitles;

    const subtitle = subtitles.find((item, index) => {
        const nextSubtitle = subtitles[index + 1];

        const gap = nextSubtitle
            ? nextSubtitle.start - item.end
            : Infinity;

        const effectiveEnd = gap <= 1.5
            ? nextSubtitle.start
            : item.end;

        return currentTime >= item.start && currentTime < effectiveEnd;
    });

    if (subtitle && subtitleFontsReady) {
        clearTimeout(subtitleHideTimeout);

        englishLine.textContent = subtitle.en;
        thaiLine.textContent = subtitle.th;

        radioSubtitles.classList.add("is-ready");

    } else {
        hideRadioSubtitles();
    }
}


// Fade out before clearing subtitle text
function hideRadioSubtitles() {
    if (!radioSubtitles.classList.contains("is-ready")) {
        return;
    }

    radioSubtitles.classList.remove("is-ready");

    clearTimeout(subtitleHideTimeout);

    subtitleHideTimeout = setTimeout(() => {
        if (!radioSubtitles.classList.contains("is-ready")) {
            document.getElementById("subtitle-english").textContent = "";
            document.getElementById("subtitle-thai").textContent = "";
        }
    }, 200);
}

const radioSubtitles = document.getElementById("radio-subtitles");

let subtitleFontsReady = false;

document.fonts.ready.then(() => {
    subtitleFontsReady = true;
});

// ===================================
// RADIO STATION PLAYBACK CONTROL
// ===================================

let currentStationNumber = 1;
let radioHasFinished = false;
let canLeaveStation = false;

const radioStation = document.getElementById("radio-station");
const radioOverlay = document.getElementById("radio-transition-overlay");

// Play selected station
async function playRadioStation(stationNumber) {
    radioActionButton.disabled = true;
    radioHasFinished = false;

    radioActionButton.textContent = "TUNING IN---";

    radioAudio.src = `assets/audio/station-${stationNumber}.mp3`;
    radioAudio.load();

    // Clear previous subtitles
    document.getElementById("subtitle-english").textContent = "";
    document.getElementById("subtitle-thai").textContent = "";
    radioSubtitles.classList.remove("is-ready");

    try {
        await radioAudio.play();
    } catch (error) {
        console.error("Unable to play audio:", error);
        radioActionButton.disabled = false;
        radioActionButton.textContent =
            stationNumber === 1 ? "TUNE IN" : "NEXT STATION";
    }
}

// Button action
radioActionButton.addEventListener("click", async () => {

    // Leave Station 3
    if (currentStationNumber === 3 && canLeaveStation) {
    canLeaveStation = false;
    radioActionButton.disabled = true;

    radioOverlay.classList.add("is-active");

    await wait(3000);

    radioStation.classList.remove("is-visible");
    contentScene.classList.add("hidden");

    returnFromRadioToChristmasRoom();

    await wait(200);

    radioOverlay.classList.remove("is-active");

    // Reset radio for a fresh visit
    currentStationNumber = 1;
    radioHasFinished = false;

    radioAudio.pause();
    radioAudio.currentTime = 0;
    radioAudio.removeAttribute("src");
    radioAudio.load();

    radioActionButton.textContent = "TUNE IN";
    radioActionButton.disabled = false;

    return;
}

    // Start Station 1
    if (currentStationNumber === 1 && !radioHasFinished) {
        if (radioAudio.paused && radioAudio.currentTime === 0) {
            playRadioStation(1);
        }
        return;
    }

    // Move to the next station
    if (radioHasFinished && currentStationNumber < 3) {
        currentStationNumber++;
        playRadioStation(currentStationNumber);
    }
});

// Update subtitles while audio plays
radioAudio.addEventListener("timeupdate", updateRadioSubtitles);

// When a station finishes
radioAudio.addEventListener("ended", () => {

    // Clear subtitles
    document.getElementById("subtitle-english").textContent = "";
    document.getElementById("subtitle-thai").textContent = "";
    radioSubtitles.classList.remove("is-ready");

    radioHasFinished = true;

    // Station 1 and 2
    if (currentStationNumber < 3) {
        radioActionButton.textContent = "NEXT STATION";
        radioActionButton.disabled = false;
        return;
    }

    // Station 3: Wait for user to leave
    if (currentStationNumber === 3) {
        radioActionButton.textContent = "LEAVE STATION";
        radioActionButton.disabled = false;
        canLeaveStation = true;
    }

    activateJournalBubble();
});

/* =====================================
   RETURN TO CHRISTMAS ROOM FROM RADIO
   Preserve Existing Bubble State
===================================== */

function returnFromRadioToChristmasRoom() {

    // Restore the existing Christmas Room
    mainScene.classList.remove("hidden");
    mainScene.classList.remove("is-fading-out");

    // Restore scene visibility without restarting its animations
    mainScene.style.opacity = "1";

}


/* ================================
   JOURNAL ROOM
================================ */

const booksBubble = document.getElementById("books-bubble");

const journalRoom = document.getElementById("journal-room");
const journalOverlay = document.getElementById("radio-transition-overlay");

const journalObjects = [
    document.getElementById("journal-item"),
    document.getElementById("notebook-1-item"),
    document.getElementById("notebook-2-item"),
    document.getElementById("letter-item")
];

const journalEntryImage = document.getElementById("journal-entry-image");
const journalReadingOverlay = document.getElementById("journal-reading-overlay");
const journalCloseButton = document.getElementById("journal-close-button");

const journalEntries = [
    "Rendered Images/card-1.JPG",
    "Rendered Images/card-2.JPG",
    "Rendered Images/card-3.JPG",
    "Rendered Images/card-4.JPG"
];

let journalHasOpened = false;
let currentJournalIndex = 0;

const journalReturnButton = document.getElementById("journal-return-button");
const clock = document.getElementById("new-year-clock");


/* เปิดใช้งาน Books Bubble */

function activateJournalBubble() {
    if (!booksBubble || journalHasOpened) return;

    booksBubble.classList.add("is-active");
}


/* กด Books Bubble เพื่อเข้าห้องจดบันทึก */

booksBubble.addEventListener("click", async () => {

    if (!booksBubble.classList.contains("is-active") || journalHasOpened) {
        return;
    }

    journalHasOpened = true;

    customCursor?.classList.remove("visible");

    booksBubble.classList.remove("is-active");
    booksBubble.classList.add("is-bursting");

    playStarBurst();
    stopSparkleAmbience();

    await wait(900);

    booksBubble.style.visibility = "hidden";
    booksBubble.style.pointerEvents = "none";

    await openJournalRoom();
});


/* เข้าห้องจดบันทึก */

async function openJournalRoom() {

    journalOverlay.classList.add("is-active");

    await wait(3000);

    mainScene.classList.add("hidden");
    contentScene.classList.remove("hidden");

    radioStation.classList.add("hidden");
    journalRoom.classList.remove("hidden");

    await wait(200);

    journalRoom.classList.add("is-visible");

    journalOverlay.classList.remove("is-active");

    activateJournalEntry(0);
}


/* เปิดไฟล์ตามลำดับ */

function activateJournalEntry(index) {

    currentJournalIndex = index;

    journalObjects.forEach((object, objectIndex) => {
        object.classList.toggle("is-active", objectIndex === index);
    });

}


/* กดวัตถุเพื่อเปิดเนื้อหาด้านใน */

journalObjects.forEach((object, index) => {

    object.dataset.clickSound = "paper";

    object.addEventListener("click", () => {

        if (!object.classList.contains("is-active")) return;

        journalEntryImage.src = journalEntries[index];

        journalReadingOverlay.classList.add("is-open");

    });

});


/* ปิดหน้าต่างอ่าน */

journalCloseButton.addEventListener("click", () => {

    journalReadingOverlay.classList.remove("is-open");

    if (currentJournalIndex < journalObjects.length - 1) {

        // Unlock the next journal object
        activateJournalEntry(currentJournalIndex + 1);

    } else {

        // All four entries have been read
        journalObjects.forEach(object => {
            object.classList.remove("is-active");
        });

        // Show the return button
        journalReturnButton.classList.add("is-visible");

    }

});


/* ==========================================
   NEW YEAR BONUS
   COMPLETE CLOCK SEQUENCE
========================================== */

let newYearBonusStarted = false;


/* ==========================================
   JOURNAL RETURN
========================================== */

journalReturnButton.addEventListener("click", async () => {
    journalReturnButton.disabled = true;

    journalRoom.classList.remove("is-visible");

    await wait(1000);

    contentScene.classList.add("hidden");

    // Return to the dark Christmas room
    await returnToChristmasRoom();

    // A brief pause before the clock begins
    await wait(700);

    journalRoom.classList.add("hidden");

    startNewYearBonus();
});



/* ==========================================
   RETURN TO CHRISTMAS ROOM
   FADE IN FROM BLACK
========================================== */

async function returnToChristmasRoom() {

    // Create a dedicated transition overlay
    let transitionOverlay =
        document.getElementById("room-return-blackout");

    if (!transitionOverlay) {
        transitionOverlay = document.createElement("div");
        transitionOverlay.id = "room-return-blackout";

        Object.assign(transitionOverlay.style, {
            position: "fixed",
            inset: "0",
            width: "100%",
            height: "100%",
            background: "#000",
            opacity: "0",
            pointerEvents: "none",
            zIndex: "10000",
            transition: "opacity 1200ms ease"
        });

        document.body.appendChild(transitionOverlay);
    }

    // Fade into black
    transitionOverlay.style.opacity = "0";

    await new Promise(resolve =>
        requestAnimationFrame(resolve)
    );

    transitionOverlay.style.opacity = "1";

    await wait(1300);

    // Prepare the Christmas room behind the black screen
    // Start with the same close-up camera position as New Year Bonus
    roomCamera.style.transition = "none";
    roomCamera.style.transform =
        "scale(1.5) translateY(12%)";

    roomDark.style.transition = "none";
    roomDimlight.style.transition = "none";
    roomLight.style.transition = "none";

    roomDark.style.opacity = "1";
    roomDimlight.style.opacity = "0";
    roomLight.style.opacity = "0";

    mainScene.style.transition = "none";
    mainScene.style.opacity = "1";
    mainScene.classList.remove("hidden");

    // Ensure the close-up position is rendered before revealing the room
    await new Promise(resolve =>
        requestAnimationFrame(resolve)
    );

    // Fade back into the Christmas room
    transitionOverlay.style.opacity = "0";

    await wait(1300);

    transitionOverlay.remove();
}



/* ==========================================
   WEB AUDIO API
   SYNTHESIZED NEW YEAR SOUNDS
========================================== */

async function getNewYearAudioContext() {
    initializeSFX();

    if (!sfxAudioContext) {
        console.warn("New Year audio context unavailable.");
        return null;
    }

    if (sfxAudioContext.state === "suspended") {
        await sfxAudioContext.resume();
    }

    return sfxAudioContext;
}


/* ==========================================
   STAR CHIME
========================================== */

function playStarChime() {
    if (!sfxAudioContext ||
        sfxAudioContext.state !== "running") return;

    const context = sfxAudioContext;
    const now = context.currentTime;

    const frequencies = [1318.51, 1760, 2093];

    frequencies.forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = frequency;

        const start = now + index * 0.045;

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(
            index === 0 ? 0.12 : 0.065,
            start + 0.025
        );
        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            start + 1.15
        );

        oscillator.connect(gain);
        gain.connect(context.destination);

        oscillator.start(start);
        oscillator.stop(start + 1.2);
    });
}



/* ==========================================
   CELESTIAL GLASS CHIMES
   Delicate sparkling constellation bells
========================================== */

function playConstellationChime() {

    if (
        !sfxAudioContext ||
        sfxAudioContext.state !== "running"
    ) {
        return;
    }

    const context = sfxAudioContext;
    const now = context.currentTime;

    // โน้ตกระดิ่งใส สุ่มต่างกันเล็กน้อย
    const notes = [
        880,
        987.77,
        1108.73,
        1174.66,
        1318.51
    ];

    const frequency =
        notes[Math.floor(Math.random() * notes.length)];

    // ==========================================
    // MAIN GLASS BELL
    // ==========================================

    const bell = context.createOscillator();
    const bellGain = context.createGain();

    bell.type = "sine";
    bell.frequency.setValueAtTime(frequency, now);

    bellGain.gain.setValueAtTime(0.0001, now);

    bellGain.gain.exponentialRampToValueAtTime(
        0.022,
        now + 0.015
    );

    bellGain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + 0.85
    );

    bell.connect(bellGain);
    bellGain.connect(context.destination);

    bell.start(now);
    bell.stop(now + 0.9);

    // ==========================================
    // GLASS HARMONIC
    // ==========================================

    const harmonic = context.createOscillator();
    const harmonicGain = context.createGain();

    harmonic.type = "sine";

    harmonic.frequency.setValueAtTime(
        frequency * 2.01,
        now
    );

    harmonicGain.gain.setValueAtTime(0.0001, now);

    harmonicGain.gain.exponentialRampToValueAtTime(
        0.006,
        now + 0.02
    );

    harmonicGain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + 0.65
    );

    harmonic.connect(harmonicGain);
    harmonicGain.connect(context.destination);

    harmonic.start(now);
    harmonic.stop(now + 0.7);

    // ==========================================
    // TINY STAR RESONANCE
    // ==========================================

    const sparkle = context.createOscillator();
    const sparkleGain = context.createGain();

    sparkle.type = "sine";

    sparkle.frequency.setValueAtTime(
        frequency * 3.92,
        now + 0.025
    );

    sparkleGain.gain.setValueAtTime(0.0001, now);

    sparkleGain.gain.exponentialRampToValueAtTime(
        0.0025,
        now + 0.025
    );

    sparkleGain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + 0.48
    );

    sparkle.connect(sparkleGain);
    sparkleGain.connect(context.destination);

    sparkle.start(now);
    sparkle.stop(now + 0.5);
}



/* ==========================================
   CONSTELLATION CHIME SEQUENCE
========================================== */

async function playConstellationChimeSequence(
    duration,
    interval = 260
) {

    const startTime = performance.now();

    while (true) {

        const elapsed = performance.now() - startTime;

        if (elapsed >= duration) {
            break;
        }

        playConstellationChime();

        const remaining = duration - elapsed;

        await wait(Math.min(interval, remaining));
    }
}



/* ==========================================
   CELESTIAL AWAKENING SOUND
   LARGE CENTRAL STAR MANIFESTATION
========================================== */

function playStarManifestationSound() {

    if (!sfxAudioContext ||
        sfxAudioContext.state !== "running") return;

    const context = sfxAudioContext;
    const now = context.currentTime;

    const master = context.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.24, now + 2.2);
    master.gain.setValueAtTime(0.24, now + 4.0);
    master.gain.exponentialRampToValueAtTime(
        0.0001,
        now + 7.5
    );

    const lowpass = context.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.setValueAtTime(1200, now);
    lowpass.frequency.linearRampToValueAtTime(
        2200,
        now + 3.5
    );
    lowpass.frequency.linearRampToValueAtTime(
        900,
        now + 7.5
    );
    lowpass.Q.value = 0.5;

    const delay = context.createDelay(2);
    delay.delayTime.value = 0.55;

    const feedback = context.createGain();
    feedback.gain.value = 0.22;

    const echoGain = context.createGain();
    echoGain.gain.value = 0.24;

    master.connect(lowpass);

    lowpass.connect(context.destination);

    lowpass.connect(delay);
    delay.connect(echoGain);
    echoGain.connect(context.destination);

    delay.connect(feedback);
    feedback.connect(delay);

    // Warm harmonic foundation
    const tones = [
        { frequency: 196.00, volume: 0.20 },
        { frequency: 246.94, volume: 0.15 },
        { frequency: 293.66, volume: 0.12 },
        { frequency: 392.00, volume: 0.08 },
        { frequency: 493.88, volume: 0.045 }
    ];

    tones.forEach((tone, index) => {

        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = "sine";

        oscillator.frequency.setValueAtTime(
            tone.frequency,
            now
        );

        // Gentle pitch movement
        oscillator.detune.setValueAtTime(
            -4 + index * 2,
            now
        );

        oscillator.detune.linearRampToValueAtTime(
            4 - index,
            now + 3.5
        );

        oscillator.detune.linearRampToValueAtTime(
            0,
            now + 7
        );

        const startDelay = index * 0.18;

        gain.gain.setValueAtTime(
            0.0001,
            now
        );

        gain.gain.linearRampToValueAtTime(
            tone.volume,
            now + 2.5 + startDelay
        );

        gain.gain.setValueAtTime(
            tone.volume,
            now + 4.0
        );

        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            now + 7.2
        );

        oscillator.connect(gain);
        gain.connect(master);

        oscillator.start(now + startDelay);
        oscillator.stop(now + 7.5);
    });

    // Soft ethereal upper harmonics
    const shimmerNotes = [
        { frequency: 587.33, start: 1.2 },
        { frequency: 698.46, start: 2.1 },
        { frequency: 783.99, start: 3.0 }
    ];

    shimmerNotes.forEach(note => {

        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = note.frequency;

        gain.gain.setValueAtTime(
            0.0001,
            now + note.start
        );

        gain.gain.linearRampToValueAtTime(
            0.025,
            now + note.start + 0.8
        );

        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            now + note.start + 3.2
        );

        oscillator.connect(gain);
        gain.connect(master);

        oscillator.start(now + note.start);
        oscillator.stop(now + note.start + 3.3);
    });
}


/* ==========================================
   FINAL BELL
   LONG RESONANT ECHO
========================================== */

function createFinalBellAudio() {
    const context = sfxAudioContext;

    const masterGain = context.createGain();
    masterGain.gain.value = 0.65;

    const dryGain = context.createGain();
    dryGain.gain.value = 0.65;

    const lowpass = context.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 10000;

    const delay1 = context.createDelay(2);
    const delay2 = context.createDelay(2);

    const feedback1 = context.createGain();
    const feedback2 = context.createGain();

    const wetGain = context.createGain();
    wetGain.gain.value = 0.28;

    delay1.delayTime.value = 0.42;
    delay2.delayTime.value = 0.78;

    feedback1.gain.value = 0.48;
    feedback2.gain.value = 0.35;

    dryGain.connect(masterGain);

    lowpass.connect(delay1);

    delay1.connect(wetGain);
    delay1.connect(feedback1);
    feedback1.connect(delay1);

    delay1.connect(delay2);

    delay2.connect(wetGain);
    delay2.connect(feedback2);
    feedback2.connect(delay2);

    wetGain.connect(masterGain);
    masterGain.connect(context.destination);

    function play(level = 1) {
        const now = context.currentTime;

        const partials = [
            { frequency: 440, volume: 0.23, decay: 20 },
            { frequency: 1214, volume: 0.15, decay: 18 },
            { frequency: 2376, volume: 0.095, decay: 15 },
            { frequency: 3916, volume: 0.055, decay: 12 },
            { frequency: 5852, volume: 0.025, decay: 9 }
        ];

        partials.forEach((partial, index) => {
            const oscillator = context.createOscillator();
            const envelope = context.createGain();

            oscillator.type = "sine";
            oscillator.frequency.setValueAtTime(
                partial.frequency,
                now
            );

            const attack = 0.035 + index * 0.015;

            envelope.gain.setValueAtTime(0.0001, now);

            envelope.gain.exponentialRampToValueAtTime(
                partial.volume * level,
                now + attack
            );

            envelope.gain.exponentialRampToValueAtTime(
                0.0001,
                now + partial.decay
            );

            oscillator.connect(envelope);
            envelope.connect(dryGain);
            envelope.connect(lowpass);

            oscillator.start(now);
            oscillator.stop(now + partial.decay + 0.2);
        });
    }

    return {
        context,
        masterGain,
        dryGain,
        lowpass,
        wetGain,
        play
    };
}


/* ==========================================
   DISTANT BELL ECHO
========================================== */

function makeBellSoundDistant(bellSystem) {
    if (!bellSystem.context) return;

    const context = bellSystem.context;
    const now = context.currentTime;

    // Fade away the direct bell sound
    bellSystem.dryGain.gain.setTargetAtTime(
        0.008,
        now,
        1.5
    );

    // Make the echo more prominent
    bellSystem.wetGain.gain.setTargetAtTime(
        0.85,
        now,
        2
    );

    // Soften the high frequencies
    bellSystem.lowpass.frequency.setTargetAtTime(
        1800,
        now,
        3
    );

    // Keep the distant echo audible
    bellSystem.masterGain.gain.setTargetAtTime(
        0.55,
        now + 2,
        5
    );
}


/* ==========================================
   CLOCK TICK SOUND
========================================== */

function playClockTick(frequency = 1100) {
    if (!sfxAudioContext ||
        sfxAudioContext.state !== "running") return;

    const context = sfxAudioContext;
    const now = context.currentTime;

    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.09, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

    oscillator.connect(gain);
    gain.connect(context.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.09);
}

/* ==========================================
   CELESTIAL RESONANCE SOUND
   Sound synchronized with golden waves
========================================== */

function playResonancePulse(isFinal = false) {

    if (!sfxAudioContext ||
        sfxAudioContext.state !== "running") return;

    const context = sfxAudioContext;
    const now = context.currentTime;

    const master = context.createGain();
    const filter = context.createBiquadFilter();

    const strength = isFinal ? 1.35 : 1;

    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(
        0.075 * strength,
        now + 0.18
    );

    master.gain.exponentialRampToValueAtTime(
        0.0001,
        now + (isFinal ? 4.2 : 3.2)
    );

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1800, now);
    filter.frequency.linearRampToValueAtTime(
        2600,
        now + 1.2
    );
    filter.frequency.exponentialRampToValueAtTime(
        1100,
        now + (isFinal ? 4.2 : 3.2)
    );

    filter.Q.value = 0.6;

    master.connect(filter);
    filter.connect(context.destination);

    const notes = [
        { frequency: 174.61, volume: 0.65 },
        { frequency: 349.23, volume: 0.25 },
        { frequency: 523.25, volume: 0.10 }
    ];

    notes.forEach((note, index) => {

        const oscillator = context.createOscillator();
        const gain = context.createGain();

        oscillator.type = "sine";

        oscillator.frequency.setValueAtTime(
            note.frequency,
            now
        );

        oscillator.frequency.linearRampToValueAtTime(
            note.frequency + (isFinal ? 9 : 4),
            now + 1.5
        );

        gain.gain.setValueAtTime(0.0001, now);

        gain.gain.linearRampToValueAtTime(
            note.volume,
            now + 0.25 + index * 0.08
        );

        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            now + (isFinal ? 4.2 : 3.2)
        );

        oscillator.connect(gain);
        gain.connect(master);

        oscillator.start(now);
        oscillator.stop(now + (isFinal ? 4.3 : 3.3));
    });
}


/* ==========================================
   START NEW YEAR BONUS
========================================== */

async function startNewYearBonus() {
    if (newYearBonusStarted) return;

    newYearBonusStarted = true;

    const bonusScene =
        document.getElementById("new-year-bonus-scene");

    const clock =
        document.getElementById("new-year-clock");    

    const clockPhase =
        document.getElementById("new-year-clock-phase");

    const clockNumbers =
        document.querySelectorAll(".clock-number");

    const starHand =
        document.getElementById("new-year-star-hand");

    const starEmergence =
    document.getElementById("new-year-star-emergence");

    if (starEmergence) {
         starEmergence.classList.remove(
        "is-awakening",
        "is-burst"
    );
    }

    clockPhase.classList.remove("is-distorting");    

    const blackout =
        document.getElementById("new-year-blackout");

    const sky =
        document.getElementById("new-year-sky");

    const lightBloom =
        document.getElementById("new-year-light-bloom");    

    if (!bonusScene || !clockPhase || !starHand || !blackout) {
        console.error("New Year Bonus elements not found.");
        newYearBonusStarted = false;
        return;
    }

    
/* ==========================================
   INITIAL RESET
========================================== */

// Prepare the camera BEFORE showing the bonus scene
// This prevents the full-room frame from flashing first

roomCamera.style.transition = "none";
roomCamera.style.transform = "scale(1.5) translateY(12%)";

clock.style.transition = "none";
clock.style.transform = "scale(1.5)";

bonusScene.style.display = "block";
bonusScene.classList.remove(
    "hidden",
    "is-welcome-backdrop",
    "is-starting"
);

bonusScene.style.display = "block";
bonusScene.style.opacity = "1";

bonusScene.querySelector(".welcome-pa-svg")?.remove();

clockPhase.style.opacity = "1";
blackout.style.opacity = "0";

if (sky) sky.style.opacity = "0";

starHand.classList.remove(
    "is-visible",
    "is-shimmering"
);

starHand.style.transition = "none";
starHand.style.transform = "rotate(0deg)";

clockNumbers.forEach(number => {
    number.classList.remove("is-visible");
});

if (starEmergence) {
    starEmergence.classList.remove(
        "is-awakening",
        "is-burst"
    );
}

clockPhase.classList.remove(
    "is-distorting",
    "is-star-glowing"
);

roomDark.style.opacity = "1";
roomDimlight.style.opacity = "0";
roomLight.style.opacity = "0";

// Allow the initial camera position to render
await new Promise(resolve =>
    requestAnimationFrame(resolve)
);

await getNewYearAudioContext();



/* ==========================================
   PREPARE CAMERA AND CLOCK ZOOM
========================================== */

// Begin with a close-up of the Christmas tree
roomCamera.style.transition = "none";
roomCamera.style.transform = "scale(1.5) translateY(12%)";

// The large star and clock begin at the same close-up scale
clock.style.transition = "none";
clock.style.transform = "scale(1.5)";

await new Promise(resolve =>
    requestAnimationFrame(resolve)
);



/* ==========================================
   PHASE 1: LARGE STAR MANIFESTATION
========================================== */

// Reset previous visual states
if (starEmergence) {
    starEmergence.classList.remove(
        "is-awakening",
        "is-burst"
    );
}

starHand.classList.remove("is-shimmering");

clockPhase.classList.remove(
    "is-distorting",
    "is-star-glowing"
);

await new Promise(resolve =>
    requestAnimationFrame(resolve)
);

/* THE LIGHT BEGINS TO GATHER */
if (starEmergence) {
    starEmergence.classList.add("is-awakening");
}

playStarManifestationSound();
await wait(2200);

/* DIMENSIONAL OPENING */
if (starEmergence) {
    starEmergence.classList.add("is-burst");
}

clockPhase.classList.add("is-distorting");
await wait(550);
clockPhase.classList.remove("is-distorting");

/* THE STAR EMERGES FROM THE LIGHT */
starHand.style.transition = "none";
starHand.style.transform = "rotate(0deg)";

await new Promise(resolve =>
    requestAnimationFrame(resolve)
);

starHand.style.transition = "";


clockPhase.classList.add("is-star-glowing");
starHand.classList.add("is-visible");

/* ==========================================
   CAMERA SLOWLY PULLS BACK
========================================== */

// Longer, slower cinematic camera movement
const CAMERA_PULLBACK_DURATION = 30000;

// Smoothly reveal the full Christmas room
roomCamera.style.transition =
    `transform ${CAMERA_PULLBACK_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1)`;

roomCamera.style.transform =
    "scale(1) translateY(0%)";

// The large star scales down together with the camera
clock.style.transition =
    `transform ${CAMERA_PULLBACK_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1)`;

clock.style.transform = "scale(1)";

// Keep the central star glowing throughout the entire pullback
await wait(CAMERA_PULLBACK_DURATION);


/* ==========================================
   THE CAMERA HAS REACHED ITS FINAL VIEW
========================================== */

// Let the complete room remain visible for a moment
// while the central star continues glowing
starHand.classList.add("is-shimmering");

await wait(3000);

/* THE AMBIENT LIGHT SLOWLY FADES */
clockPhase.classList.remove("is-star-glowing");

await wait(1800);


/* A MOMENT OF STILLNESS BEFORE THE LITTLE STARS */
await wait(1500);


/* ==========================================
   PHASE 2: TWELVE CLOCK STARS APPEAR
========================================== */

for (let index = 0; index < clockNumbers.length; index++) {

    // ให้ดาวเริ่มปรากฏก่อน
    clockNumbers[index].classList.add("is-visible");

    // รอให้ภาพเริ่มแสดง
    await wait(200);

    // เล่นเสียงหลังดาวเริ่มปรากฏ
    playStarChime();

    // รักษาจังหวะระหว่างดาว
    await wait(650);
}

   // รอให้เสียงดาวดวงสุดท้ายจบ
    await wait(1300);
 

/* ==========================================
   PHASE 3: FIRST RESONANT BELL
========================================== */

const bellSystem = createFinalBellAudio();

bellSystem.play();

await wait(1800);


/* ==========================================
   PHASE 4: CLOCK ACCELERATION
========================================== */

const rotationDuration = 22000;
const totalRotation = 360 * 6;
const initialAngle = 0;

roomDark.style.transition = "none";
roomDimlight.style.transition = "none";
roomLight.style.transition = "none";

const startTime = performance.now();

let nextTickTime = 0;
let tickIndex = 0;

function animateClock(now) {
    const elapsed = now - startTime;

    const progress = Math.min(
        elapsed / rotationDuration,
        1
    );

    const easedProgress = progress * progress;

    const angle =
        initialAngle + totalRotation * easedProgress;

    starHand.style.transform = `rotate(${angle}deg)`;

    const lightProgress =
        easedProgress * Math.PI * 12;

    const brightness =
        (1 - Math.cos(lightProgress)) / 2;

    roomLight.style.opacity = brightness;
    roomDark.style.opacity = 1 - brightness;

    roomDimlight.style.opacity =
        1 - Math.abs(brightness * 2 - 1);

    const tickInterval =
        850 - easedProgress * 580;

    if (elapsed >= nextTickTime) {
        playClockTick(
            tickIndex % 2 === 0 ? 1100 : 850
        );

        tickIndex++;
        nextTickTime = elapsed + tickInterval;
    }

    if (progress < 1) {
        requestAnimationFrame(animateClock);
    } else {
        finishNewYearClock();
    }
}

// ⭐ เริ่มการหมุนตรงนี้
requestAnimationFrame(animateClock);


/* ==========================================
   TWELVE CLOCK STARS JOIN THE SKY
========================================== */

    async function scatterClockStars() {
    const sky = document.getElementById("new-year-sky");

    const numbersContainer = document.getElementById(
        "new-year-clock-numbers"
    );

    const clockStars = numbersContainer.querySelectorAll(".clock-number");

    // อ่านพื้นที่อ้างอิงของแต่ละ parent
    const numbersRect = numbersContainer.getBoundingClientRect();
    const skyRect = sky.getBoundingClientRect();

    const destinations = [
        [0.12, 0.20],
        [0.34, 0.13],
        [0.60, 0.16],
        [0.85, 0.23],
        [0.92, 0.48],
        [0.78, 0.76],
        [0.58, 0.87],
        [0.36, 0.78],
        [0.12, 0.72],
        [0.23, 0.48],
        [0.46, 0.34],
        [0.72, 0.42]
    ];

    for (let index = 0; index < clockStars.length; index++) {
        const star = clockStars[index];

        const [targetX, targetY] = destinations[index];

        // ตำแหน่งเป้าหมายบนหน้าจอ
        const screenX = window.innerWidth * targetX;
        const screenY = window.innerHeight * targetY;

        // แปลงพิกัดให้ตรงกับ parent ของดาว
        const starLocalX = screenX - numbersRect.left;
        const starLocalY = screenY - numbersRect.top;

        // แปลงพิกัดให้ตรงกับ parent ของจุดแสง
        const dotLocalX = screenX - skyRect.left;
        const dotLocalY = screenY - skyRect.top;

        // สร้างจุดแสงปลายทางบนท้องฟ้า
        const dot = document.createElement("div");
        dot.className = "sky-travel-dot";

        dot.style.left = `${dotLocalX}px`;
        dot.style.top = `${dotLocalY}px`;

        sky.appendChild(dot);

        // เคลื่อนดาวออกจากหน้าปัด
        star.style.left = `${starLocalX}px`;
        star.style.top = `${starLocalY}px`;

        star.classList.add("is-travelling");

        // จุดแสงค่อย ๆ ปรากฏตามหลังดาว
        setTimeout(() => {
            dot.classList.add("is-visible");
        }, 3900);

        await wait(300);
    }

    // รอให้ดาวทั้ง 12 ดวงเดินทางและจางหาย
    await wait(5200);

    clockStars.forEach(star => {
        star.style.display = "none";
    });
}


/* ==========================================
   FINISH CLOCK AND REVEAL AURORA SKY
========================================== */

async function finishNewYearClock() {

    roomDark.style.opacity = "1";
    roomDimlight.style.opacity = "0";
    roomLight.style.opacity = "0";

    // Final bell strike
    bellSystem.play();

    await wait(2200);

    // Fade out clock temporarily
    clockPhase.style.opacity = "0";

    // Enter complete darkness
    blackout.style.opacity = "1";

    await wait(3800);


    // Fade out the Christmas room completely
const mainScene = document.getElementById("main-scene");

if (mainScene) {
    mainScene.style.transition = "opacity 3s ease";
    mainScene.style.opacity = "0";
}


    /* ======================================
       PREPARE THE NIGHT SKY
    ====================================== */

    const sky = document.getElementById("new-year-sky");

    const aurora = document.getElementById("new-year-aurora");

    const scatteredStars = document.querySelectorAll(
        ".scattered-star"
    );

    const resonanceStar = document.getElementById("new-year-resonance-star");

    if (!sky || !aurora || !resonanceStar) {
        console.error("New Year Sky elements not found.");
        return;
    }

    sky.classList.remove("is-aurora-active");

    scatteredStars.forEach(star => {
        star.classList.remove("is-visible");
    });

    resonanceStar.classList.remove("is-visible");


    /* ======================================
       REVEAL THE NIGHT SKY
    ====================================== */

    // เปิดแสงเหนือก่อนเปิดฉากท้องฟ้า
    sky.classList.add("is-aurora-active");

    sky.style.opacity = "1";

    await wait(1200);

    // Remove the blackout to reveal the sky
    blackout.style.opacity = "0";

    await wait(3000);


/* ======================================
   BRING THE CLOCK BACK
====================================== */

// Keep the clock above the sky
clockPhase.style.zIndex = "5";

// Restore the original clock
clockPhase.style.opacity = "1";

// Play the final bell as the clock appears
bellSystem.play(1);

await wait(2500);


/* ======================================
   TWELVE STARS LEAVE THE CLOCK
====================================== */

// ให้เสียงระฆังค่อย ๆ เปลี่ยนเป็นเสียงก้องจากระยะไกล
makeBellSoundDistant(bellSystem);

// ให้ดาวทั้ง 12 ดวงเดินทางออกจากหน้าปัด
await scatterClockStars();

// ทำให้ท้องฟ้าสงบนิ่ง
sky.classList.add("is-sky-settled");



    /* ======================================
       ADD EXTRA CELESTIAL GLINTS
    ====================================== */

    for (
    let index = 0;
    index < scatteredStars.length;
    index++
) {

    scatteredStars[index].classList.add("is-visible");

    // No chime in the aurora sky scene

    await wait(450);
}

/* ======================================
   CENTRAL RESONANCE STAR
====================================== */

await wait(2500);

// ให้ดาวสั่นพ้องปรากฏก่อน
resonanceStar.classList.add("is-visible");

// รอให้ดาวดวงใหม่พร้อมรับช่วงต่อ
await wait(50);

// ซ่อนดาวจากฉากนาฬิกาโดยไม่ทำให้เกิดช่วงว่าง
clockPhase.style.transition = "none";
clockPhase.style.opacity = "0";
clockPhase.style.pointerEvents = "none";
clockPhase.style.display = "none";


// ======================================
// STAR RESONANCE
// ======================================

sky.classList.add("is-resonating");

// Play the existing resonance pulses
const resonanceTimings = [
    0,
    1.6,
    3.2,
    5.0,
    6.6,
    8.2
];

let elapsed = 0;

for (const timing of resonanceTimings) {
    await wait((timing - elapsed) * 1000);

    playResonancePulse();

    elapsed = timing;
}

await wait((10.5 - elapsed) * 1000);


/* ==========================================
   PREPARE AND REVEAL POEM
========================================== */

const poemFrame = document.getElementById("star-wish-frame");

const thaiPoem = document.getElementById("star-wish-thai");
const englishPoem = document.getElementById("star-wish-english");
const finalMessage = document.getElementById(
    "new-year-final-message"
);

const thaiAudio = document.getElementById("star-wish-thai-audio");
const englishAudio = document.getElementById("star-wish-english-audio");

const nextButton = document.getElementById("star-wish-next-button");

const constellationFrame = document.getElementById(
    "constellation-poem-frame"
);

if (
    !poemFrame ||
    !thaiPoem ||
    !englishPoem ||
    !finalMessage ||
    !thaiAudio ||
    !englishAudio ||
    !nextButton ||
    !constellationFrame
) {
    console.error("New Year poem elements not found.");
    return;
}


// Reset previous states
thaiPoem.classList.remove("is-active");
englishPoem.classList.remove("is-active");
finalMessage.classList.remove("is-active");

nextButton.classList.remove("is-visible", "is-activated");
nextButton.disabled = false;

poemStage = "thai";

thaiAudio.pause();
englishAudio.pause();

thaiAudio.currentTime = 0;
englishAudio.currentTime = 0;

// Prepare both languages
preparePoemParagraphs(thaiPoem);
preparePoemParagraphs(englishPoem);

setupPoemButton();


// ==========================================
// STAR LIGHT GATHERING
// ==========================================

sky.classList.add("is-star-dispersing");
lightBloom.classList.add("is-active");

await wait(3000);

// BEGIN WAVE DISSOLUTION
sky.classList.add("is-wave-dissolving");

// Final resonance pulse
playResonancePulse(true);

await wait(8000);


// ==========================================
// STAR TRANSFORMS INTO THE POEM
// ==========================================

const starPulse = document.getElementById(
    "new-year-resonance-star-pulse"
);

starPulse.classList.add("is-finished");
resonanceStar.classList.add("is-dispersing");

await wait(2200);

resonanceStar.style.display = "none";

sky.classList.remove("is-resonating");

await wait(300);



// ==========================================
// CONSTELLATION BORDER REVEAL
// ==========================================

constellationFrame.classList.remove(
    "is-assembling",
    "is-assembled"
);

poemFrame.classList.remove("is-visible");

const isPrepared =
    prepareConstellationAssembly(constellationFrame);

if (!isPrepared) return;

// Force browser to apply initial hidden state
constellationFrame.getBoundingClientRect();

await wait(100);

// ==========================================
// DRAW BORDER WITH SYNCHRONIZED CHIMES
// ==========================================

constellationFrame.classList.add("is-assembling");

// Play chimes only during the actual drawing period
const borderChimePromise =
    playConstellationChimeSequence(1900, 350);

// Wait for the original border animation
await wait(4200);

// The border is now complete
await borderChimePromise;

// Complete constellation animation
constellationFrame.classList.add("is-assembled");

// ==========================================
// INNER POEM FRAME REVEAL
// ==========================================

// Let the completed constellation breathe briefly
await wait(500);

// Slowly reveal the translucent poem curtain
poemFrame.classList.add("is-visible");

await wait(1800);

// Begin Thai poem narration
await playPoemLanguage(thaiPoem, thaiAudio);

nextButton.classList.add("is-visible");
}
}


/* ==========================================
   PLAY POEM LANGUAGE
   REVEAL PARAGRAPHS AT AUDIO TIMESTAMPS
========================================== */

async function playPoemLanguage(poemElement, audioElement) {

    const thaiPoem = document.getElementById("star-wish-thai");
    const englishPoem = document.getElementById("star-wish-english");

    // Switch visible language
thaiPoem.classList.remove("is-active");
englishPoem.classList.remove("is-active");

poemElement.classList.add("is-active");

// Always begin reading from the first paragraph
const poemFrame = document.getElementById("star-wish-frame");

if (poemFrame) {
    poemFrame.scrollTop = 0;
}

    // Reset audio
    audioElement.pause();
    audioElement.currentTime = 0;

    // Get paragraphs
    const paragraphs = Array.from(
        poemElement.querySelectorAll("p")
    );

    // Reset paragraph animations
    paragraphs.forEach(paragraph => {
        paragraph.classList.remove("is-revealed");
    });

    // Timestamp for each paragraph
    const revealTimes =
        poemElement.id === "star-wish-thai"
            ? [0, 12, 26, 41, 58]
            : [0, 16, 35, 56, 75];

    if (paragraphs.length !== revealTimes.length) {
        console.error(
            "Poem paragraph count does not match reveal timestamps.",
            {
                language: poemElement.id,
                paragraphs: paragraphs.length,
                timestamps: revealTimes.length
            }
        );

        return;
    }

    let revealedCount = 0;
    let animationFrameId = null;

    // Reveal paragraphs according to audio time
    const revealAccordingToAudio = () => {

        const currentTime = audioElement.currentTime;

        while (
            revealedCount < paragraphs.length &&
            currentTime >= revealTimes[revealedCount]
        ) {

            paragraphs[revealedCount].classList.add(
                "is-revealed"
            );

            revealedCount++;
        }

        if (!audioElement.ended) {
            animationFrameId = requestAnimationFrame(
                revealAccordingToAudio
            );
        }
    };

    // Prepare audio completion promise
    const audioEndedPromise = new Promise(resolve => {

        audioElement.addEventListener(
            "ended",
            resolve,
            { once: true }
        );

        audioElement.addEventListener(
            "error",
            resolve,
            { once: true }
        );

    });

    // Start audio
    try {

        const playbackPromise = audioElement.play();

        // Start checking audio position immediately
        animationFrameId = requestAnimationFrame(
            revealAccordingToAudio
        );

        await playbackPromise;

        await audioEndedPromise;

    } catch (error) {

        console.error(
            "Poem audio could not play:",
            error
        );

        if (animationFrameId !== null) {
            cancelAnimationFrame(animationFrameId);
        }

        return;
    }

    // Ensure every paragraph remains visible at the end
    if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
    }

    paragraphs.forEach(paragraph => {
        paragraph.classList.add("is-revealed");
    });

}


/* ==========================================
   SETUP POEM BUTTON
   THAI → ENGLISH → HAPPY NEW YEAR
========================================== */


function setupPoemButton() {

    const nextButton = document.getElementById("star-wish-next-button");
    const thaiPoem = document.getElementById("star-wish-thai");
    const englishPoem = document.getElementById("star-wish-english");
    const finalMessage = document.getElementById("new-year-final-message");

    const thaiAudio = document.getElementById("star-wish-thai-audio");
    const englishAudio = document.getElementById("star-wish-english-audio");

    const poemFrame = document.getElementById("star-wish-frame");
    const constellationContinueButton = document.getElementById(
        "constellation-continue-button"
    );

    const constellationFrame = document.getElementById(
        "constellation-poem-frame"
    );

    if (
        !nextButton ||
        !thaiPoem ||
        !englishPoem ||
        !finalMessage ||
        !thaiAudio ||
        !englishAudio ||
        !poemFrame ||
        !constellationContinueButton ||
        !constellationFrame
    ) {
        console.error("Poem button elements not found.");
        return;
    }

    if (poemButtonHandlerAttached) return;

    poemButtonHandlerAttached = true;

    // ======================================
    // POEM BUTTON: THAI → ENGLISH → HNY MESSAGE
    // ======================================

    nextButton.addEventListener("click", async () => {

        if (nextButton.disabled) return;

        nextButton.classList.add("is-activated");

        // STAGE 1: THAI → ENGLISH
        if (poemStage === "thai") {

            poemStage = "english";

            nextButton.classList.remove("is-visible");
            nextButton.disabled = true;

            thaiAudio.pause();
            thaiAudio.currentTime = 0;

            await playPoemLanguage(englishPoem, englishAudio);

            nextButton.classList.remove("is-activated");
            nextButton.disabled = false;
            nextButton.classList.add("is-visible");

            return;
        }

        // STAGE 2: ENGLISH → HAPPY NEW YEAR
        if (poemStage === "english") {

            poemStage = "final";

            nextButton.disabled = true;
            nextButton.classList.remove("is-visible");

            englishAudio.pause();

            thaiPoem.classList.remove("is-active");
            englishPoem.classList.remove("is-active");

            poemFrame.scrollTo({
                top: 0,
                behavior: "smooth"
            });

            await wait(500);

            finalMessage.classList.add("is-active");

            // Show Continue button with the final message
            constellationContinueButton.classList.add("is-visible");

            await wait(1800);

            nextButton.classList.remove("is-visible");

            return;
        }
    });

    // ======================================
    // CONTINUE BUTTON: BEGIN HNY TRANSFORMATION
    // ======================================

    constellationContinueButton.addEventListener("click", async () => {

        if (
            constellationContinueButton.disabled ||
            poemStage !== "final"
        ) {
            return;
        }

        constellationContinueButton.disabled = true;

        // Stop any remaining narration
        thaiAudio.pause();
        englishAudio.pause();

        // Fade out the entire inner message frame
        poemFrame.classList.remove("is-visible");

        // Hide the button
        constellationContinueButton.classList.remove("is-visible");

        // Wait for the glass frame to disappear
        await wait(1900);

        // Begin transforming the existing constellation
        const transformed = await transformConstellationToHNY(
            constellationFrame
        );

        if (!transformed) {
            console.error("HNY constellation transformation failed.");
            return;
        }

        // Launch fantasy fireworks after HNY is formed
        launchFantasyFireworks(() => {
        transformHNYToPA(constellationFrame);
});
}); 
}

/* ==========================================
   PREPARE POEM PARAGRAPHS
========================================== */

let poemStage = "thai";
let poemButtonHandlerAttached = false;

function preparePoemParagraphs(poemElement) {

    const paragraphs = poemElement.querySelectorAll("p");

    paragraphs.forEach(paragraph => {

        paragraph.classList.remove("is-revealed");

    });

}

/* ==========================================
   PREPARE CONSTELLATION ASSEMBLY
   SVG COORDINATE SYSTEM
========================================== */

function prepareConstellationAssembly(constellationFrame) {

    const svg = constellationFrame.querySelector("svg");

    const nodes = constellationFrame.querySelectorAll(
        ".constellation-nodes circle"
    );

    const lines = constellationFrame.querySelectorAll(
        ".constellation-line"
    );

    if (!svg || nodes.length === 0 || lines.length === 0) {
        console.error("Constellation elements not found.");
        return false;
    }

    // Reset stars to their original SVG positions
    nodes.forEach(node => {
        node.style.removeProperty("transform");
        node.style.removeProperty("opacity");
    });

    // Reset line drawing
    lines.forEach(line => {
        line.style.removeProperty("stroke-dashoffset");
        line.style.removeProperty("opacity");
    });

    // Force browser to apply reset styles
    svg.getBoundingClientRect();

    return true;
}


async function transformConstellationToHNY(constellationFrame) {

    const svg = constellationFrame.querySelector("svg");

    const nodes = Array.from(
        constellationFrame.querySelectorAll(
            ".constellation-nodes circle"
        )
    );

    const borderLines = Array.from(
        constellationFrame.querySelectorAll(
            ".constellation-line"
        )
    );

    if (!svg || nodes.length !== 20 || borderLines.length !== 2) {
        console.error("Expected 20 constellation stars and 2 border lines.");
        return false;
    }

    // Stop the original twinkling animation
    nodes.forEach(node => {
        node.style.animation = "none";
    });

    constellationFrame.classList.remove(
        "is-assembling",
        "is-assembled"
    );

    // Fade away the rectangular border
    borderLines.forEach(line => {
        line.style.opacity = "0";
        line.style.strokeDashoffset = "3200";
    });

    await wait(900);

    // HNY star positions in the original SVG coordinate system
    const targetPositions = [

        // H: 7 stars
        [180, 250],
        [180, 350],
        [180, 450],
        [260, 350],
        [340, 250],
        [340, 350],
        [340, 450],

        // N: 7 stars
        [430, 450],
        [430, 350],
        [430, 250],
        [500, 350],
        [570, 450],
        [570, 350],
        [570, 250],

        // Y: 6 stars
        [650, 250],
        [700, 300],
        [750, 350],
        [800, 300],
        [850, 250],
        [750, 450]
    ];

    // Remove any previous HNY paths
    svg.querySelectorAll(".hny-constellation-line").forEach(
        line => line.remove()
    );

    const namespace = "http://www.w3.org/2000/svg";

    const letterPaths = [
        // H
        "M 180 250 L 180 450 M 180 350 L 340 350 M 340 250 L 340 450",

        // N
        "M 430 450 L 430 250 L 570 450 L 570 250",

        // Y
        "M 650 250 L 750 350 L 850 250 M 750 350 L 750 450"
    ];

    const hnyGroup = document.createElementNS(namespace, "g");

    hnyGroup.setAttribute("class", "hny-constellation-group");

    letterPaths.forEach(pathData => {

        const path = document.createElementNS(namespace, "path");

        path.setAttribute("d", pathData);
        path.setAttribute("class", "hny-constellation-line");

        const length = path.getTotalLength();

        path.style.strokeDasharray = length;
        path.style.strokeDashoffset = length;

        hnyGroup.appendChild(path);

    });

    svg.appendChild(hnyGroup);

    // Move existing stars toward their new positions
    const startPositions = nodes.map(node => ({
        x: Number(node.getAttribute("cx")),
        y: Number(node.getAttribute("cy"))
    }));

    const duration = 2600;
    const startTime = performance.now();

    await new Promise(resolve => {

        function animateStars(now) {

            const progress = Math.min(
                (now - startTime) / duration,
                1
            );

            // Smooth ease-in-out movement
            const eased = progress < 0.5
                ? 4 * progress * progress * progress
                : 1 - Math.pow(-2 * progress + 2, 3) / 2;

            nodes.forEach((node, index) => {

                const start = startPositions[index];
                const target = targetPositions[index];

                const x = start.x + (target[0] - start.x) * eased;
                const y = start.y + (target[1] - start.y) * eased;

                node.setAttribute("cx", x);
                node.setAttribute("cy", y);

            });

            if (progress < 1) {
                requestAnimationFrame(animateStars);
            } else {
                resolve();
            }
        }

        requestAnimationFrame(animateStars);

    });

    // ==========================================
   // DRAW HNY WITH CELESTIAL GLASS CHIMES
  // ==========================================

const hnyPaths = Array.from(
    hnyGroup.querySelectorAll("path")
);

// Prepare all paths before drawing
hnyPaths.forEach(path => {

    const length = path.getTotalLength();

    path.style.strokeDasharray = length;
    path.style.strokeDashoffset = length;

});

// Start drawing all HNY paths
requestAnimationFrame(() => {

    hnyPaths.forEach(path => {
        path.style.strokeDashoffset = "0";
    });

});

// Play the same glass chime sound during drawing
const hnyChimePromise =
    playConstellationChimeSequence(1800, 230);

await wait(1800);

await hnyChimePromise;

constellationFrame.classList.add("is-hny");

    return true;
}



function launchFantasyFireworks(onComplete) {

    // ==========================================
    // CANVAS SETUP
    // ==========================================

    const canvas = document.createElement("canvas");

    canvas.id = "fantasy-fireworks-canvas";

    Object.assign(canvas.style, {
        position: "fixed",
        inset: "0",
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: "9999"
    });

    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");

    if (!ctx) {
        canvas.remove();
        return;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resizeCanvas = () => {

        width = window.innerWidth;
        height = window.innerHeight;

        const ratio = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = width * ratio;
        canvas.height = height * ratio;

        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    resizeCanvas();

    // ==========================================
    // FIREWORK COLORS
    // ==========================================

    const colors = [
        "255, 225, 175",
        "255, 248, 220",
        "170, 215, 255",
        "205, 225, 255",
        "255, 190, 210",
        "220, 190, 255"
    ];

    const particles = [];
    const rockets = [];

    // ==========================================
    // SOUND SYSTEM
    // ==========================================

    let audioContext = null;

    
function playFireworkSound() {
    if (!audioContext) {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;

        if (!AudioContextClass) return;

        audioContext = new AudioContextClass();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    const ctx = audioContext;
    const now = ctx.currentTime;

    // สร้างเสียงก้องแบบแฟนตาซี
    function createMagicReverb() {
        const length = Math.floor(ctx.sampleRate * 3.5);
        const impulse = ctx.createBuffer(2, length, ctx.sampleRate);

        for (let channel = 0; channel < 2; channel++) {
            const data = impulse.getChannelData(channel);

            for (let i = 0; i < length; i++) {
                const decay = Math.pow(1 - i / length, 3.2);
                data[i] = (Math.random() * 2 - 1) * decay;
            }
        }

        const convolver = ctx.createConvolver();
        convolver.buffer = impulse;
        return convolver;
    }

    const reverb = createMagicReverb();

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.48;

    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.72;

    reverb.connect(wetGain);
    wetGain.connect(ctx.destination);
    dryGain.connect(ctx.destination);

    // ชั้นที่ 1: เสียงระเบิดทุ้ม นุ่ม และกว้าง
    const boom = ctx.createOscillator();
    const boomGain = ctx.createGain();
    const boomFilter = ctx.createBiquadFilter();

    boom.type = "sine";
    boom.frequency.setValueAtTime(125, now);
    boom.frequency.exponentialRampToValueAtTime(42, now + 0.75);

    boomFilter.type = "lowpass";
    boomFilter.frequency.value = 260;

    boomGain.gain.setValueAtTime(0.0001, now);
    boomGain.gain.exponentialRampToValueAtTime(0.34, now + 0.035);
    boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

    boom.connect(boomFilter);
    boomFilter.connect(boomGain);
    boomGain.connect(dryGain);
    boomGain.connect(reverb);

    boom.start(now);
    boom.stop(now + 1.2);

    // ชั้นที่ 2: ประกายแก้วคริสตัล
    const sparkleNotes = [
        { frequency: 880, delay: 0.02, volume: 0.075 },
        { frequency: 1174.66, delay: 0.09, volume: 0.065 },
        { frequency: 1567.98, delay: 0.17, volume: 0.055 },
        { frequency: 1760, delay: 0.25, volume: 0.045 },
        { frequency: 2349.32, delay: 0.34, volume: 0.035 },
        { frequency: 2637.02, delay: 0.43, volume: 0.025 }
    ];

    sparkleNotes.forEach((note, index) => {
        const start = now + note.delay;

        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        oscillator.type = "sine";
        oscillator.frequency.value =
            note.frequency * (0.985 + Math.random() * 0.03);

        filter.type = "lowpass";
        filter.frequency.value = 3200;

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(
            note.volume,
            start + 0.025
        );
        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            start + 1.25 + index * 0.08
        );

        oscillator.connect(filter);
        filter.connect(gain);
        gain.connect(dryGain);
        gain.connect(reverb);

        oscillator.start(start);
        oscillator.stop(start + 1.5 + index * 0.08);
    });

    // ชั้นที่ 3: เสียงระยิบระยับที่โปรยลงมา
    for (let i = 0; i < 18; i++) {
        const delay = 0.12 + Math.random() * 0.85;
        const start = now + delay;

        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();

        const frequency = 1400 + Math.random() * 2200;

        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(
            frequency,
            start
        );
        oscillator.frequency.exponentialRampToValueAtTime(
            frequency * 0.72,
            start + 0.35
        );

        const volume = 0.008 + Math.random() * 0.018;

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(
            volume,
            start + 0.012
        );
        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            start + 0.55 + Math.random() * 0.3
        );

        oscillator.connect(gain);
        gain.connect(dryGain);
        gain.connect(reverb);

        oscillator.start(start);
        oscillator.stop(start + 0.95);
    }

    // ปิดเสียงก้องหลังเสียงทั้งหมดจางลง
    wetGain.gain.setValueAtTime(0.48, now);
    wetGain.gain.setValueAtTime(0.48, now + 2.2);
    wetGain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + 4
    );

    dryGain.gain.setValueAtTime(0.72, now);
    dryGain.gain.setValueAtTime(0.72, now + 1.5);
    dryGain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + 2.5
    );
}


    // ==========================================
    // CREATE FIREWORK BURST
    // ==========================================

    function createBurst(x, y) {

        const color = colors[
            Math.floor(Math.random() * colors.length)
        ];

        const count = 95;

        for (let i = 0; i < count; i++) {

            const angle =
                Math.PI * 2 * i / count +
                (Math.random() - 0.5) * 0.15;

            const speed = 1.8 + Math.random() * 5.5;

            particles.push({

                x,
                y,

                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,

                alpha: 1,
                radius: 1.3 + Math.random() * 2.4,

                color,

                gravity: 0.035 + Math.random() * 0.025,

                decay: 0.004 + Math.random() * 0.005,

                trail: []

            });
        }

        playFireworkSound();
    }

    // ==========================================
    // ROCKET LAUNCH
    // ==========================================

    function launchRocket(targetX, targetY) {

        rockets.push({

            x: targetX,
            y: height + 20,

            targetX,
            targetY,

            speed: 8 + Math.random() * 2,

            color: colors[
                Math.floor(Math.random() * colors.length)
            ]

        });
    }

    // ==========================================
    // FIREWORK SCHEDULE
    // ==========================================

    const burstLocations = [
        [0.18, 0.30],
        [0.38, 0.20],
        [0.63, 0.25],
        [0.82, 0.30],
        [0.50, 0.15],
        [0.28, 0.43],
        [0.72, 0.42]
    ];

    burstLocations.forEach((position, index) => {

        setTimeout(() => {

            launchRocket(
                width * position[0],
                height * position[1]
            );

        }, index * 650);

    });

    // ==========================================
    // ANIMATION
    // ==========================================

    let animationStart = performance.now();

    function animateFireworks(now) {

        const elapsed = now - animationStart;

        ctx.clearRect(0, 0, width, height);

        // Rocket movement
        for (let i = rockets.length - 1; i >= 0; i--) {

            const rocket = rockets[i];

            rocket.y -= rocket.speed;

            ctx.beginPath();
            ctx.moveTo(rocket.x, rocket.y + 15);
            ctx.lineTo(rocket.x, rocket.y);

            ctx.strokeStyle = `rgba(${rocket.color}, 0.9)`;
            ctx.lineWidth = 2;
            ctx.shadowBlur = 15;
            ctx.shadowColor = `rgb(${rocket.color})`;

            ctx.stroke();

            if (rocket.y <= rocket.targetY) {

                createBurst(rocket.targetX, rocket.targetY);

                rockets.splice(i, 1);
            }
        }

        // Particle movement
        particles.forEach(particle => {

            particle.trail.push({
                x: particle.x,
                y: particle.y
            });

            if (particle.trail.length > 5) {
                particle.trail.shift();
            }

            particle.x += particle.vx;
            particle.y += particle.vy;

            particle.vy += particle.gravity;

            particle.vx *= 0.985;
            particle.vy *= 0.985;

            particle.alpha -= particle.decay;

            // Draw glowing trail
            if (particle.trail.length > 1) {

                ctx.beginPath();

                ctx.moveTo(
                    particle.trail[0].x,
                    particle.trail[0].y
                );

                particle.trail.forEach(point => {
                    ctx.lineTo(point.x, point.y);
                });

                ctx.strokeStyle =
                    `rgba(${particle.color}, ${Math.max(0, particle.alpha * 0.5)})`;

                ctx.lineWidth = 1.5;
                ctx.shadowBlur = 10;
                ctx.shadowColor = `rgb(${particle.color})`;

                ctx.stroke();
            }

            // Draw particle
            ctx.beginPath();

            ctx.arc(
                particle.x,
                particle.y,
                particle.radius,
                0,
                Math.PI * 2
            );

            ctx.fillStyle =
                `rgba(${particle.color}, ${Math.max(0, particle.alpha)})`;

            ctx.shadowBlur = 18;
            ctx.shadowColor = `rgb(${particle.color})`;

            ctx.fill();

        });

        // Remove expired particles
        for (let i = particles.length - 1; i >= 0; i--) {

            if (particles[i].alpha <= 0) {
                particles.splice(i, 1);
            }
        }

        ctx.shadowBlur = 0;

        if (
            elapsed < 12000 ||
            particles.length > 0 ||
            rockets.length > 0
        ) {

            requestAnimationFrame(animateFireworks);

                } else {

            canvas.remove();

            if (audioContext) {
                audioContext.close();
                audioContext = null;
            }

            if (typeof onComplete === "function") {
                onComplete();
            }
        }
    }

    requestAnimationFrame(animateFireworks);
}



async function transformHNYToPA(constellationFrame) {
    const svg = constellationFrame.querySelector("svg");

    const nodes = Array.from(
        constellationFrame.querySelectorAll(
            ".constellation-nodes circle"
        )
    );

    const hnyGroup = svg?.querySelector(
        ".hny-constellation-group"
    );

    if (!svg || nodes.length !== 20 || !hnyGroup) {
        console.error("HNY constellation is not ready for transformation.");
        return false;
    }

    // ==========================================
    // P ♡ A TARGET POSITIONS
    // คงพิกัดจากเวอร์ชันที่คุณชอบไว้ทั้งหมด
    // ==========================================

    const targetPositions = [

        // P: 9 stars
        [230, 250],
        [230, 300],
        [230, 350],
        [230, 400],
        [230, 450],
        [285, 250],
        [335, 275],
        [350, 315],
        [330, 350],

        // Heart: 9 stars
        [430, 290],
        [460, 255],
        [500, 280],
        [540, 255],
        [570, 290],
        [550, 350],
        [500, 410],
        [450, 350],
        [415, 315],

        // A: 9 stars
        [650, 450],
        [675, 390],
        [700, 330],
        [725, 270],
        [750, 330],
        [775, 390],
        [800, 450],
        [690, 370],
        [760, 370]
    ];

    // ==========================================
    // PREPARE EXISTING STARS
    // ==========================================

    const allNodes = [...nodes];

    // Add 7 additional stars.
    for (let i = 0; i < 7; i++) {
        const source = nodes[(i * 3) % nodes.length];

        const extra = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "circle"
        );

        const startX = Number(source.getAttribute("cx"));
        const startY = Number(source.getAttribute("cy"));

        extra.setAttribute(
            "cx",
            startX + (Math.random() - 0.5) * 35
        );

        extra.setAttribute(
            "cy",
            startY + (Math.random() - 0.5) * 35
        );

        extra.setAttribute("r", 2.8);
        extra.style.opacity = "0";
        extra.style.animation = "none";

        svg.querySelector(".constellation-nodes").appendChild(extra);

        allNodes.push(extra);
    }

    // Save starting positions.
    const startPositions = allNodes.map(node => ({
        x: Number(node.getAttribute("cx")),
        y: Number(node.getAttribute("cy"))
    }));

    // ==========================================
    // FADE OUT HNY LINES
    // ==========================================

    hnyGroup.style.transition = "opacity 1.4s ease";
    hnyGroup.style.opacity = "0";

    await wait(250);

    // ==========================================
    // ORIGINAL STAR TRANSFORMATION
    // ==========================================

    const duration = 3400;
    const startTime = performance.now();

    await new Promise(resolve => {

        function animateStars(now) {
            const progress = Math.min(
                (now - startTime) / duration,
                1
            );

            const eased = progress < 0.5
                ? 4 * progress * progress * progress
                : 1 - Math.pow(-2 * progress + 2, 3) / 2;

            allNodes.forEach((node, index) => {
                const start = startPositions[index];
                const target = targetPositions[index];

                const x = start.x + (target[0] - start.x) * eased;
                const y = start.y + (target[1] - start.y) * eased;

                node.setAttribute("cx", x);
                node.setAttribute("cy", y);

                if (index >= 20) {
                    node.style.opacity = String(
                        Math.min(1, progress * 2.2)
                    );
                }
            });

            if (progress < 1) {
                requestAnimationFrame(animateStars);
            } else {
                resolve();
            }
        }

        requestAnimationFrame(animateStars);
    });

    // ==========================================
    // STARS HAVE ARRIVED
    // REMOVE OLD HNY LINES
    // ==========================================

    hnyGroup.remove();

    allNodes.forEach(node => {
        node.style.opacity = "1";
    });
   
    
    
    const svgNS = "http://www.w3.org/2000/svg";

    const connections = [
    // P: เส้นแกนตั้งและส่วนโค้งด้านบน
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [0, 5],
    [5, 6],
    [6, 7],
    [7, 8],
    [8, 2],

    // Heart: เชื่อมกลับจุดเริ่มต้นให้เป็นรูปหัวใจ
    [9, 10],
    [10, 11],
    [11, 12],
    [12, 13],
    [13, 14],
    [14, 15],
    [15, 16],
    [16, 17],
    [17, 9],

    // A: เส้นขอบสองข้าง
    [18, 19],
    [19, 20],
    [20, 21],
    [21, 22],
    [22, 23],
    [23, 24],

    // A: เส้นขวางกลางตัวอักษร
    [19, 25],
    [25, 26],
    [26, 23]
];

    // Create the group and insert it into the SVG first.
    const paGroup = document.createElementNS(svgNS, "g");
    paGroup.setAttribute("class", "pa-constellation-group");

    svg.querySelector(".constellation-nodes").before(paGroup);

    const paLines = [];

    // Create all lines inside the attached SVG group.
    connections.forEach(([from, to]) => {
        const first = allNodes[from];
        const second = allNodes[to];

        const line = document.createElementNS(svgNS, "line");

        line.setAttribute("x1", first.getAttribute("cx"));
        line.setAttribute("y1", first.getAttribute("cy"));
        line.setAttribute("x2", second.getAttribute("cx"));
        line.setAttribute("y2", second.getAttribute("cy"));

        line.setAttribute("class", "pa-constellation-line");

        line.style.stroke = "rgba(255, 238, 198, 0.98)";
        line.style.strokeWidth = "2.2";
        line.style.strokeLinecap = "round";
        line.style.strokeLinejoin = "round";

        line.style.filter = `
            drop-shadow(0 0 5px rgba(255, 235, 185, 0.95))
            drop-shadow(0 0 12px rgba(255, 220, 155, 0.75))
            drop-shadow(0 0 24px rgba(160, 205, 255, 0.35))
        `;

        paGroup.appendChild(line);

        // Calculate length only after insertion into SVG.
        const length = line.getTotalLength();

        line.style.strokeDasharray = `${length}`;
        line.style.strokeDashoffset = `${length}`;

        paLines.push(line);
    });

    // Make sure initial dash positions are rendered.
    paGroup.getBoundingClientRect();

    
// ==========================================
// DRAW CONSTELLATION WITH CRYSTAL SPARKLES
// ==========================================

for (const line of paLines) {

    line.style.strokeDashoffset = "0";

    playConstellationChime();

    await wait(130);
}

// ปล่อยให้เสียงค่อย ๆ ลอยหายไปหลังวาดเสร็จ
stopConstellationSparkle();

    // Wait for the final line to finish.
    await wait(1900);

    // Keep all lines visible.
    paLines.forEach(line => {
        line.style.strokeDasharray = "none";
        line.style.strokeDashoffset = "0";
    });

    constellationFrame.classList.add("is-pa");

}


/* ==========================================
   INITIAL WELCOME BACKDROP
   STATIC P ♡ A CONSTELLATION
========================================== */

function initializeWelcomePAConstellation() {

    const scene =
        document.getElementById("new-year-bonus-scene");

    const frame =
        document.getElementById("constellation-poem-frame");

    if (!scene || !frame) return;

    // Prevent duplicate initialization
    if (frame.querySelector(".welcome-pa-svg")) return;

    // =====================================
    // SHOW STATIC NEW YEAR SKY
    // =====================================

    scene.classList.remove("hidden");
    scene.classList.add("is-welcome-backdrop");

    const aurora =
        document.getElementById("new-year-aurora");

    if (aurora) {
        aurora.classList.add("is-aurora-active");
    }

    // =====================================
    // CONSTELLATION POSITIONS
    // Same 27 positions as transformHNYToPA()
    // =====================================

    const targetPositions = [
        [230, 250],
        [230, 300],
        [230, 350],
        [230, 400],
        [230, 450],

        [285, 250],
        [335, 275],
        [350, 315],
        [330, 350],

        [430, 290],
        [460, 255],
        [500, 280],
        [540, 255],
        [570, 290],

        [550, 350],
        [500, 410],
        [450, 350],
        [415, 315],

        [650, 450],
        [675, 390],
        [700, 330],
        [725, 270],
        [750, 330],
        [775, 390],
        [800, 450],

        [690, 370],
        [760, 370]
    ];

    // =====================================
    // CONSTELLATION CONNECTIONS
    // Same 27 connections as transformHNYToPA()
    // =====================================

    const connections = [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [0, 5],
        [5, 6],
        [6, 7],
        [7, 8],
        [8, 2],

        [9, 10],
        [10, 11],
        [11, 12],
        [12, 13],
        [13, 14],
        [14, 15],
        [15, 16],
        [16, 17],
        [17, 9],

        [18, 19],
        [19, 20],
        [20, 21],
        [21, 22],
        [22, 23],
        [23, 24],

        [19, 25],
        [25, 26],
        [26, 23]
    ];

    // =====================================
    // CREATE SEPARATE SVG
    // Do not modify the original SVG
    // =====================================

    const svgNS = "http://www.w3.org/2000/svg";

    const svg = document.createElementNS(svgNS, "svg");

    svg.setAttribute("viewBox", "0 0 1000 700");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("class", "welcome-pa-svg");
    svg.setAttribute("aria-hidden", "true");

    // =====================================
    // CREATE CONNECTION LINES
    // =====================================

    const lineGroup =
        document.createElementNS(svgNS, "g");

    lineGroup.setAttribute("class", "welcome-pa-lines");

    connections.forEach(([startIndex, endIndex]) => {

        const start = targetPositions[startIndex];
        const end = targetPositions[endIndex];

        const line =
            document.createElementNS(svgNS, "line");

        line.setAttribute("x1", start[0]);
        line.setAttribute("y1", start[1]);
        line.setAttribute("x2", end[0]);
        line.setAttribute("y2", end[1]);

        line.setAttribute("class", "welcome-pa-line");

        lineGroup.appendChild(line);

    });

    svg.appendChild(lineGroup);

    // =====================================
    // CREATE 27 STARS
    // =====================================

    const starGroup =
        document.createElementNS(svgNS, "g");

    starGroup.setAttribute("class", "welcome-pa-stars");

    targetPositions.forEach(([x, y], index) => {

        const star =
            document.createElementNS(svgNS, "circle");

        star.setAttribute("cx", x);
        star.setAttribute("cy", y);

        const radius =
            index % 5 === 0 ? 4 : 3;

        star.setAttribute("r", radius);
        star.setAttribute("class", "welcome-pa-star");

        starGroup.appendChild(star);

    });

    svg.appendChild(starGroup);

    // =====================================
    // INSERT STATIC CONSTELLATION
    // =====================================

    frame.appendChild(svg);

}


// ==========================================
// INITIALIZE WHEN DOCUMENT IS READY
// ==========================================

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeWelcomePAConstellation,
        { once: true }
    );

} else {

    initializeWelcomePAConstellation();

}
