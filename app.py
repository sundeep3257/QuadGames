import os
from flask import Flask, render_template, request, redirect, url_for

app = Flask(__name__)

CHARACTERS = ['Avi', 'Cassia', 'Isabella', 'Soomin']
MINIGAMES = ['Snake', 'Alien Invaders', 'Whack-an-MSTP', 'Flappy Bird']

@app.route('/')
def index():
    """Home page with character and minigame selection"""
    return render_template('index.html', characters=CHARACTERS, minigames=MINIGAMES)

@app.route('/play')
def play():
    """Redirect to the selected minigame with character parameter"""
    character = request.args.get('character')
    minigame = request.args.get('minigame', 'Snake')
    
    # Validate character
    if not character or character not in CHARACTERS:
        return redirect(url_for('index'))
    
    # Route to appropriate minigame
    if minigame == 'Snake':
        return redirect(url_for('snake', character=character))
    elif minigame == 'Alien Invaders':
        return redirect(url_for('alien_invaders', character=character))
    elif minigame == 'Whack-an-MSTP':
        return redirect(url_for('whack_an_mstp', character=character))
    elif minigame == 'Flappy Bird':
        return redirect(url_for('flappy_bird', character=character))
    else:
        # Placeholder for other games
        return redirect(url_for('index'))

@app.route('/snake')
def snake():
    """Snake game page"""
    character = request.args.get('character')
    
    # Validate character, redirect to home if missing
    if not character or character not in CHARACTERS:
        return redirect(url_for('index'))
    
    # Get other characters for food
    other_characters = [c for c in CHARACTERS if c != character]
    
    return render_template('snake.html', 
                         character=character, 
                         other_characters=other_characters,
                         all_characters=CHARACTERS)

@app.route('/alien_invaders')
def alien_invaders():
    """Alien Invaders game page"""
    character = request.args.get('character')
    
    # Validate character, redirect to home if missing
    if not character or character not in CHARACTERS:
        return redirect(url_for('index'))
    
    # Get other characters for aliens
    other_characters = [c for c in CHARACTERS if c != character]
    
    return render_template('alien_invaders.html',
                         character=character,
                         other_characters=other_characters,
                         all_characters=CHARACTERS)

@app.route('/whack_an_mstp')
def whack_an_mstp():
    """Whack-an-MSTP game page"""
    character = request.args.get('character')
    
    # Validate character, redirect to home if missing
    if not character or character not in CHARACTERS:
        return redirect(url_for('index'))
    
    # Get other characters for targets
    other_characters = [c for c in CHARACTERS if c != character]
    
    return render_template('whack_an_mstp.html',
                         character=character,
                         other_characters=other_characters,
                         all_characters=CHARACTERS)

@app.route('/flappy_bird')
def flappy_bird():
    """Flappy Bird game page"""
    character = request.args.get('character')
    
    # Validate character, redirect to home if missing
    if not character or character not in CHARACTERS:
        return redirect(url_for('index'))
    
    # Get other characters for pipes
    other_characters = [c for c in CHARACTERS if c != character]
    
    return render_template('flappy_bird.html',
                         character=character,
                         other_characters=other_characters,
                         all_characters=CHARACTERS)

if __name__ == '__main__':
    # Run the Flask app
    # Usage: python app.py
    # Then navigate to http://localhost:5000 in your browser
    port = int(os.environ.get('PORT', 5000))
    app.run(debug=False, host='0.0.0.0', port=port)
