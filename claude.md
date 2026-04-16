# 🏋️ CrossFit, HYROX & Nutrition Website — Claude Code Build Guide

A step-by-step specification for Claude Code to build a high-performance fitness learning website focused on CrossFit, HYROX, and clean eating habits.

---

## Project Overview

**Goal:** Build a sleek, high-energy fitness website that teaches users everything about CrossFit training, HYROX racing, and healthy eating habits — with workout guides, nutrition tips, and structured learning content.

**Brand Identity:**
- Name: **FitForge** (or customize)
- Vibe: Raw, athletic, powerful — like a premium gym brand
- Aesthetic: Dark background, bold typography, high-contrast accents

**Tech Stack:**
- Framework: React (Vite)
- Styling: Tailwind CSS
- Routing: React Router v6
- State: React Context API
- Icons: Lucide React
- Fonts: `Bebas Neue` (headings) + `Inter` (body)

**Color Palette:**
- Background: `#0d0d0d` (near black)
- Primary Accent: `#ff4d00` (fire orange)
- Secondary Accent: `#00e5ff` (electric cyan)
- Surface: `#1a1a1a`
- Text: `#f0f0f0`

---

## Step 1 — Project Scaffolding

```bash
npm create vite@latest fitforge -- --template react
cd fitforge
npm install react-router-dom tailwindcss lucide-react
npx tailwindcss init -p
```

Add Google Fonts to `index.html`:
```html
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
```

Configure `tailwind.config.js` with custom colors, fonts, and screen breakpoints.

---

## Step 2 — Folder Structure

```
src/
├── assets/
│   └── images/          # CrossFit, HYROX, food photos
├── components/
│   ├── layout/
│   │   ├── Navbar.jsx
│   │   └── Footer.jsx
│   ├── ui/
│   │   ├── SectionHero.jsx
│   │   ├── TopicCard.jsx
│   │   ├── TipCard.jsx
│   │   ├── WorkoutBlock.jsx
│   │   └── NutritionCard.jsx
├── pages/
│   ├── Home.jsx
│   ├── CrossFit.jsx
│   ├── Hyrox.jsx
│   └── Nutrition.jsx
├── data/
│   ├── crossfit.json
│   ├── hyrox.json
│   └── nutrition.json
└── App.jsx
```

---

## Step 3 — Data Layer (`/data/`)

### `crossfit.json`

```json
{
  "intro": "CrossFit is a high-intensity functional fitness program combining weightlifting, cardio, and gymnastics.",
  "history": "Founded by Greg Glassman in 2000, CrossFit has grown into a global fitness movement with over 15,000 affiliated gyms.",
  "coreValues": [
    "Constantly varied movements",
    "High intensity output",
    "Functional movements that mimic real life"
  ],
  "movements": [
    {
      "name": "Deadlift",
      "category": "Weightlifting",
      "difficulty": "Intermediate",
      "muscles": ["Hamstrings", "Glutes", "Lower Back"],
      "description": "A foundational lift pulling a loaded barbell from the floor to hip height.",
      "tips": ["Keep your back flat", "Drive through your heels", "Brace your core"]
    },
    {
      "name": "Box Jump",
      "category": "Plyometrics",
      "difficulty": "Beginner",
      "muscles": ["Quads", "Calves", "Glutes"],
      "description": "Explosive jump onto a raised box, building power and coordination.",
      "tips": ["Land softly", "Full hip extension at top", "Step down — don't jump down"]
    },
    {
      "name": "Pull-Up",
      "category": "Gymnastics",
      "difficulty": "Beginner",
      "muscles": ["Lats", "Biceps", "Core"],
      "description": "Upper body pulling movement using a bar, foundational to CrossFit gymnastics.",
      "tips": ["Engage your lats before pulling", "Full arm extension at bottom", "Keep core tight"]
    },
    {
      "name": "Thruster",
      "category": "Combo",
      "difficulty": "Advanced",
      "muscles": ["Quads", "Shoulders", "Triceps"],
      "description": "A front squat into an overhead press in one fluid movement — one of CrossFit's most demanding exercises.",
      "tips": ["Use leg drive to press", "Keep elbows up in rack position", "Full lockout overhead"]
    },
    {
      "name": "Double Under",
      "category": "Cardio",
      "difficulty": "Intermediate",
      "muscles": ["Calves", "Coordination", "Cardiovascular"],
      "description": "Jump rope passes under your feet twice per jump — a key CrossFit cardio skill.",
      "tips": ["Small quick jumps", "Wrists do the work", "Maintain a consistent rhythm"]
    }
  ],
  "benchmarkWODs": [
    {
      "name": "Fran",
      "description": "21-15-9 reps of Thrusters (43kg) and Pull-Ups for time",
      "level": "Advanced",
      "goal": "Under 5 minutes for elite athletes"
    },
    {
      "name": "Cindy",
      "description": "As many rounds as possible in 20 mins: 5 Pull-Ups, 10 Push-Ups, 15 Air Squats",
      "level": "Beginner",
      "goal": "20+ rounds for advanced athletes"
    },
    {
      "name": "Murph",
      "description": "1 mile run, 100 Pull-Ups, 200 Push-Ups, 300 Squats, 1 mile run — with a 20lb vest",
      "level": "Advanced",
      "goal": "Completion is the goal for most"
    }
  ],
  "beginnerPlan": [
    "Week 1–2: Learn foundational movements (air squat, push-up, ring row)",
    "Week 3–4: Add barbell basics (deadlift, front squat)",
    "Week 5–6: Introduce first benchmark WODs at scaled weights",
    "Week 7–8: First full RX workout attempt"
  ]
}
```

---

### `hyrox.json`

```json
{
  "intro": "HYROX is a global fitness race combining 8km of running with 8 functional workout stations — the ultimate test of endurance and strength.",
  "founded": "2017, Hamburg, Germany",
  "format": "Run 1km → Complete 1 workout station → Repeat 8 times",
  "stations": [
    {
      "order": 1,
      "name": "SkiErg",
      "distance": "1,000m",
      "description": "Full-body pulling movement on a ski ergometer, targeting lats, core, and cardiovascular endurance.",
      "tips": ["Hinge at the hips, not just arms", "Maintain a strong core throughout", "Pace yourself — it's the first station"]
    },
    {
      "order": 2,
      "name": "Sled Push",
      "distance": "50m",
      "weight": "102kg (men) / 72kg (women)",
      "description": "Push a heavy sled 50 meters across the floor using explosive leg power.",
      "tips": ["Stay low with a forward lean", "Short quick steps", "Drive from the hips"]
    },
    {
      "order": 3,
      "name": "Sled Pull",
      "distance": "50m",
      "weight": "78kg (men) / 38kg (women)",
      "description": "Pull a weighted sled 50 meters toward you using a rope.",
      "tips": ["Keep your back straight", "Use short hand-over-hand pulls", "Don't lock your knees"]
    },
    {
      "order": 4,
      "name": "Burpee Broad Jump",
      "reps": "80m",
      "description": "Perform a burpee then leap forward — covering 80 meters total through explosive jumps.",
      "tips": ["Consistent jump distance saves time", "Keep your core engaged", "Land softly, transition fast"]
    },
    {
      "order": 5,
      "name": "Rowing",
      "distance": "1,000m",
      "description": "Row 1,000 meters on a Concept2 rowing machine.",
      "tips": ["Legs-body-arms sequence", "Aim for a consistent split pace", "Don't go out too fast"]
    },
    {
      "order": 6,
      "name": "Farmers Carry",
      "distance": "200m",
      "weight": "2 × 24kg (men) / 2 × 16kg (women)",
      "description": "Carry two kettlebells 200 meters around a course.",
      "tips": ["Walk tall, don't lean", "Grip tight but relax your shoulders", "Short rest sets if needed"]
    },
    {
      "order": 7,
      "name": "Sandbag Lunges",
      "distance": "100m",
      "weight": "20kg (men) / 10kg (women)",
      "description": "Lunge 100 meters while holding a sandbag on your shoulders.",
      "tips": ["Keep torso upright", "Full knee extension each step", "Breathe rhythmically"]
    },
    {
      "order": 8,
      "name": "Wall Balls",
      "reps": "100 reps",
      "weight": "9kg (men) / 6kg (women)",
      "description": "Squat and throw a medicine ball to a 10ft target — 100 times.",
      "tips": ["Use your legs to drive the ball", "Catch at chest height", "Break into sets of 20–25"]
    }
  ],
  "categories": [
    { "name": "Open", "description": "Individual race, standard weights" },
    { "name": "Pro", "description": "Elite category with faster athletes" },
    { "name": "Doubles", "description": "Teams of 2 alternating stations" },
    { "name": "Relay 4", "description": "Team of 4, each member runs 2km + 2 stations" }
  ],
  "trainingPlan": [
    "Phase 1 (Weeks 1–4): Build running base — 3 runs/week at easy pace",
    "Phase 2 (Weeks 5–8): Introduce station-specific drills (SkiErg, Row, Wall Balls)",
    "Phase 3 (Weeks 9–12): Combine run + station simulations, increase weight",
    "Phase 4 (Weeks 13–16): Race simulation — full 8km + all 8 stations at race pace",
    "Race Week: Taper — light movement, rest, hydrate, sleep"
  ],
  "targetTimes": [
    { "level": "Beginner", "time": "90–120 mins" },
    { "level": "Intermediate", "time": "70–90 mins" },
    { "level": "Advanced", "time": "55–70 mins" },
    { "level": "Elite", "time": "Under 55 mins" }
  ]
}
```

---

### `nutrition.json`

```json
{
  "intro": "Fueling your body correctly is as important as training. Clean eating habits support performance, recovery, and long-term health.",
  "pillars": [
    {
      "name": "Eat Whole Foods",
      "icon": "🥦",
      "description": "Base your diet on foods in their natural form — vegetables, fruits, legumes, whole grains, and lean proteins.",
      "tips": [
        "Fill half your plate with vegetables at every meal",
        "Choose brown rice, quinoa, or oats over processed grains",
        "Avoid foods with more than 5 ingredients on the label"
      ]
    },
    {
      "name": "Prioritize Protein",
      "icon": "🍗",
      "description": "Protein repairs muscle, supports recovery, and keeps you full. Aim for 1.6–2.2g per kg of bodyweight when training.",
      "sources": ["Chicken breast", "Eggs", "Greek yogurt", "Salmon", "Lentils", "Tofu", "Cottage cheese"],
      "tips": [
        "Include a protein source in every meal",
        "Have a protein-rich snack within 30 mins after training",
        "Spread protein intake across meals, not just dinner"
      ]
    },
    {
      "name": "Healthy Carbohydrates",
      "icon": "🍠",
      "description": "Carbs are your primary fuel for high-intensity training. Choose slow-digesting, nutrient-dense sources.",
      "sources": ["Sweet potato", "Oats", "Brown rice", "Banana", "Quinoa", "Whole grain bread"],
      "tips": [
        "Time carbs around workouts for best performance",
        "Don't fear carbs — they power your WODs and HYROX races",
        "Choose complex carbs over sugar-based energy"
      ]
    },
    {
      "name": "Good Fats",
      "icon": "🥑",
      "description": "Healthy fats support joint health, hormone production, and brain function — essential for active people.",
      "sources": ["Avocado", "Olive oil", "Almonds", "Walnuts", "Salmon", "Chia seeds", "Flaxseed"],
      "tips": [
        "Add avocado or olive oil to salads",
        "Snack on a handful of nuts instead of chips",
        "Include oily fish 2–3 times per week"
      ]
    },
    {
      "name": "Hydration",
      "icon": "💧",
      "description": "Even 2% dehydration reduces performance. Hydration affects strength, endurance, and recovery.",
      "tips": [
        "Drink 2–3 liters of water daily minimum",
        "Add an extra 500ml for every 60 mins of training",
        "Drink a glass of water first thing every morning",
        "Limit alcohol — it impairs muscle recovery",
        "Electrolytes matter on long training days — add a pinch of salt or use a low-sugar electrolyte drink"
      ]
    },
    {
      "name": "Pre-Workout Nutrition",
      "icon": "⚡",
      "description": "Eat the right foods 1–2 hours before training for sustained energy without stomach discomfort.",
      "examples": [
        "Oats with banana and peanut butter",
        "Rice cakes with turkey slices",
        "Sweet potato and eggs",
        "Greek yogurt with berries and granola"
      ]
    },
    {
      "name": "Post-Workout Recovery",
      "icon": "🔁",
      "description": "The 30–60 minute window after training is critical for muscle repair and glycogen replenishment.",
      "examples": [
        "Protein shake with banana",
        "Chicken and rice bowl",
        "Eggs on whole grain toast",
        "Cottage cheese with fruit"
      ]
    },
    {
      "name": "Habits to Drop",
      "icon": "🚫",
      "description": "Small daily habits that quietly undermine your performance and health.",
      "list": [
        "Skipping breakfast before training",
        "Relying on energy drinks daily",
        "Eating processed snacks between meals",
        "Going to bed hungry after evening workouts",
        "Ignoring vegetables in favour of just protein",
        "Eating too fast — slows digestion signals"
      ]
    }
  ],
  "mealPlanExample": {
    "title": "Sample High-Performance Day",
    "meals": [
      { "time": "7:00 AM", "label": "Breakfast", "meal": "Oats + 2 boiled eggs + banana + black coffee" },
      { "time": "10:00 AM", "label": "Snack", "meal": "Greek yogurt + mixed berries + chia seeds" },
      { "time": "12:30 PM", "label": "Lunch", "meal": "Grilled chicken breast + quinoa + roasted vegetables + olive oil drizzle" },
      { "time": "3:30 PM", "label": "Pre-Workout", "meal": "Rice cake + almond butter + apple slices" },
      { "time": "5:00 PM", "label": "Training", "meal": "CrossFit WOD or HYROX session" },
      { "time": "6:00 PM", "label": "Post-Workout", "meal": "Protein shake + banana" },
      { "time": "7:30 PM", "label": "Dinner", "meal": "Salmon fillet + sweet potato + steamed broccoli + lemon" },
      { "time": "9:00 PM", "label": "Evening Snack", "meal": "Cottage cheese + walnuts (optional, if hungry)" }
    ]
  }
}
```

---

## Step 4 — Pages

### 4.1 — `Home.jsx`

- Full-screen hero section with bold headline:
  **"TRAIN HARDER. EAT SMARTER. GO FURTHER."**
- Dark background with animated orange/cyan gradient glow
- Three large navigation cards below the hero:
  - 🏋️ **CrossFit** → `/crossfit`
  - 🏃 **HYROX** → `/hyrox`
  - 🥗 **Nutrition** → `/nutrition`
- Each card: bold title, short description, striking background image, hover glow effect
- Footer strip: motivational quote that cycles every 5 seconds

### 4.2 — `CrossFit.jsx`

Sections in order:

1. **Hero Banner** — "What is CrossFit?" with intro paragraph
2. **Core Values** — 3 icon + text cards (varied / intense / functional)
3. **History** — collapsible accordion block
4. **Movements Library** — filterable grid by category (All / Weightlifting / Gymnastics / Cardio / Combo)
   - Each card: movement name, category badge, difficulty, muscles targeted, tips
5. **Benchmark WODs** — 3 featured WOD cards (Fran, Cindy, Murph) with description and goal time
6. **Beginner Plan** — 8-week timeline visual (step-by-step progress line)

### 4.3 — `Hyrox.jsx`

Sections in order:

1. **Hero Banner** — "What is HYROX?" with intro and founded info
2. **Race Format Explainer** — visual showing the 8× loop of Run 1km → Station
3. **8 Stations Grid** — numbered cards (1–8) each showing:
   - Station name + order badge
   - Distance/reps/weight
   - Description
   - 3 performance tips
4. **Race Categories** — 4 cards (Open, Pro, Doubles, Relay)
5. **Target Times Table** — Beginner to Elite with color-coded time ranges
6. **16-Week Training Plan** — Phase-by-phase timeline list

### 4.4 — `Nutrition.jsx`

Sections in order:

1. **Hero Banner** — "Fuel Your Performance" with intro paragraph
2. **8 Pillars of Clean Eating** — card grid:
   - Whole Foods, Protein, Carbs, Fats, Hydration, Pre-Workout, Post-Workout, Habits to Drop
   - Each card: emoji icon, title, description, tips list
3. **Sample Meal Plan** — timeline-style day view (7am → 9pm)
   - Each meal block: time, label, meal description, colored left border
4. **Quick Tips Ticker** — horizontal scrolling strip of bite-sized nutrition tips

---

## Step 5 — UI Components

### `SectionHero.jsx`
- Props: `title`, `subtitle`, `backgroundImage`, `accentColor`
- Full-width, dark overlay, large Bebas Neue heading
- Subtle animated gradient glow behind text

### `TopicCard.jsx`
- Props: `title`, `description`, `icon`, `link`
- Used on Home page for the 3 main navigation cards
- Hover: lift + glowing border in accent color

### `WorkoutBlock.jsx`
- Props: `name`, `category`, `difficulty`, `muscles`, `tips`
- Used in CrossFit movements library
- Difficulty color: green = Beginner, yellow = Intermediate, red = Advanced

### `TipCard.jsx`
- Props: `icon`, `title`, `tips[]`
- Used throughout for quick tips
- Clean bordered card with icon accent

### `NutritionCard.jsx`
- Props: `pillar` object from nutrition.json
- Emoji icon large at top
- Description + collapsible tips list

---

## Step 6 — Navigation (`Navbar.jsx`)

- Logo: flame icon + **FitForge** in Bebas Neue
- Links: Home | CrossFit | HYROX | Nutrition
- Active link: fire orange underline
- Mobile: hamburger menu with full-screen dark overlay drawer
- Sticky on scroll with slight blur backdrop

---

## Step 7 — Routing (`App.jsx`)

```jsx
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/crossfit" element={<CrossFit />} />
  <Route path="/hyrox" element={<Hyrox />} />
  <Route path="/nutrition" element={<Nutrition />} />
  <Route path="*" element={<Navigate to="/" />} />
</Routes>
```

---

## Step 8 — Animations & Polish

- Page load: fade-in + slight upward slide for hero text
- Scroll reveals: `IntersectionObserver` adds `.visible` class to section blocks
- Station cards (HYROX): staggered entrance with `animation-delay`
- Meal plan: timeline line draws downward on scroll
- Motivational quote on Home: crossfade transition every 5 seconds
- All buttons: scale(1.04) + orange glow on hover

---

## Step 9 — Responsive Design

- Mobile `< 640px`: single column, stacked sections, hamburger nav
- Tablet `640–1024px`: 2-column grids
- Desktop `> 1024px`: 3-column grids, full nav bar

---

## Step 10 — Final Checklist

- [ ] All 4 pages render correctly with no broken routes
- [ ] All data loads from JSON files
- [ ] CrossFit movement filter works (All / Weightlifting / Gymnastics etc.)
- [ ] HYROX stations numbered 1–8 in correct order
- [ ] Nutrition meal plan timeline displays cleanly
- [ ] Mobile layout tested on all pages
- [ ] Navbar active state highlights current page
- [ ] No console errors

---

## Optional Enhancements (Phase 2)

- Add a **WOD Generator** — randomly generates a CrossFit workout from the movements library
- Add a **HYROX Race Finder** — embed or link to official HYROX event calendar
- Add a **Meal Tracker** — simple daily food log saved to localStorage
- Add a **Progress Tracker** — log benchmark WOD times and track improvement over weeks
- Add **dark/light mode** toggle (though dark is on-brand)

---

*Save this file as `crossfit-hyrox-website.md` in your project root. Then prompt Claude Code:*
> **"Build this fitness website following every step in `crossfit-hyrox-website.md`"**
