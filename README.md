# QuadGames

A Flask web application hosting multiple mini-games featuring character-based gameplay.

## Features

- **4 Playable Mini-Games:**
  - 🐍 Snake - Classic snake game with character heads
  - 👾 Alien Invaders - Space shooter with character-based enemies
  - 🔨 Whack-an-MSTP - Whack-a-mole style game
  - 🐦 Flappy Bird - Classic flappy bird mechanics

- **Character Selection:** Choose from 4 characters (Avi, Cassia, Isabella, Soomin)
- **Responsive Design:** Mobile-first design that works on all devices
- **Animated UI:** Smooth animations and visual effects throughout

## Local Development

### Prerequisites

- Python 3.8 or higher
- pip (Python package installer)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd QuadGames
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Run the application:
```bash
python app.py
```

4. Open your browser and navigate to:
```
http://localhost:5000
```

## Project Structure

```
QuadGames/
├── app.py                 # Flask application
├── requirements.txt       # Python dependencies
├── README.md             # This file
├── templates/            # Jinja2 HTML templates
│   ├── base.html
│   ├── index.html
│   ├── snake.html
│   ├── alien_invaders.html
│   ├── whack_an_mstp.html
│   └── flappy_bird.html
└── static/               # Static assets
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── snake.js
    │   ├── alien_invaders.js
    │   ├── whack_an_mstp.js
    │   └── flappy_bird.js
    └── graphics/
        ├── Avi_head.png
        ├── Cassia_head.png
        ├── Isabella_head.png
        ├── Soomin_head.png
        └── Favicon_Q.png
```

## Deployment to Render

### Prerequisites

- A Render account (sign up at https://render.com)
- Your code pushed to a Git repository (GitHub, GitLab, or Bitbucket)

### Deployment Steps

1. **Connect Repository:**
   - Log in to Render
   - Click "New +" and select "Web Service"
   - Connect your Git repository

2. **Configure Service:**
   - **Name:** QuadGames (or your preferred name)
   - **Environment:** Python 3
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `gunicorn app:app`
   - **Plan:** Choose Free or Starter plan

3. **Deploy:**
   - Click "Create Web Service"
   - Render will automatically build and deploy your application
   - Your app will be available at `https://your-app-name.onrender.com`

### Environment Variables

No environment variables are required for basic deployment. The app will automatically use the PORT environment variable provided by Render.

## Technologies Used

- **Backend:** Flask (Python)
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Templates:** Jinja2
- **Server:** Gunicorn (production)

## Game Instructions

### Snake
- Use arrow keys or WASD to control the snake
- Eat food (other characters) to grow and score points
- Avoid hitting yourself
- Walls wrap around (no collision)

### Alien Invaders
- Move left/right with arrow keys or A/D
- Auto-shoots continuously
- Destroy all aliens to win
- Each alien takes 3 hits to destroy

### Whack-an-MSTP
- Click/tap on heads as they appear
- Score points for each successful hit
- Game lasts 30 seconds
- Heads appear for 0.5-1.0 seconds

### Flappy Bird
- Tap or press Space to flap
- Navigate through pipe gaps
- Score points for each pipe passed
- Avoid collisions with pipes and boundaries

## License

This project is for personal/educational use.

## Support

For issues or questions, please open an issue in the repository.
