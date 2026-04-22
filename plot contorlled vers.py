# Vishal Wagh

import numpy as np
import random
import matplotlib.pyplot as plt

# --- GAME CONSTANTS ---
ROW_COUNT = 6
COLUMN_COUNT = 7

PLAYER_PIECE = 1
AI_PIECE = 2
EMPTY = 0

# --- COLORS ---
BLUE = '#0000FF'
WHITE = '#FFFFFF'
RED = '#FF0000'
YELLOW = '#FFFF00'

def create_board():
    """Initializes a 6x7 board with zeros."""
    return np.zeros((ROW_COUNT, COLUMN_COUNT))

def drop_piece(board, row, col, piece):
    """Places a piece in the specified location."""
    board[row][col] = piece

def is_valid_location(board, col):
    """Checks if the top row of the selected column is empty."""
    return board[ROW_COUNT - 1][col] == 0

def get_next_open_row(board, col):
    """Finds the first empty row in the selected column."""
    for r in range(ROW_COUNT):
        if board[r][col] == 0:
            return r

def print_board(board):
    """Prints the board to the console reversed (row 0 at bottom)."""
    print(np.flip(board, 0))
    print(" 0  1  2  3  4  5  6 ")

def winning_move(board, piece):
    """Checks horizontal, vertical, and diagonal locations for a win."""
    # Check horizontal locations for win
    for c in range(COLUMN_COUNT - 3):
        for r in range(ROW_COUNT):
            if (board[r][c] == piece and board[r][c+1] == piece and 
                board[r][c+2] == piece and board[r][c+3] == piece):
                return True

    # Check vertical locations for win
    for c in range(COLUMN_COUNT):
        for r in range(ROW_COUNT - 3):
            if (board[r][c] == piece and board[r+1][c] == piece and 
                board[r+2][c] == piece and board[r+3][c] == piece):
                return True

    # Check positively sloped diaganols
    for c in range(COLUMN_COUNT - 3):
        for r in range(ROW_COUNT - 3):
            if (board[r][c] == piece and board[r+1][c+1] == piece and 
                board[r+2][c+2] == piece and board[r+3][c+3] == piece):
                return True

    # Check negatively sloped diaganols
    for c in range(COLUMN_COUNT - 3):
        for r in range(3, ROW_COUNT):
            if (board[r][c] == piece and board[r-1][c+1] == piece and 
                board[r-2][c+2] == piece and board[r-3][c+3] == piece):
                return True
    return False

def draw_board(board):
    """
    Draws the board using Matplotlib.
    In Spyder, this will create a new plot in the 'Plots' pane for every move.
    """
    plt.figure(figsize=(6, 5))
    ax = plt.gca()
    ax.set_facecolor(BLUE)
    
    for c in range(COLUMN_COUNT):
        for r in range(ROW_COUNT):
            # Matplotlib coordinates need adjustment to match array logic
            if board[r][c] == PLAYER_PIECE:
                color = RED
            elif board[r][c] == AI_PIECE:
                color = YELLOW
            else:
                color = WHITE
            
            # Draw circle at (x, y) with radius 0.45
            circle = plt.Circle((c, r), 0.45, color=color, ec='black')
            ax.add_patch(circle)

    plt.xlim(-0.5, COLUMN_COUNT - 0.5)
    plt.ylim(-0.5, ROW_COUNT - 0.5)
    
    # Set axis labels to top to match typical game logic if desired, 
    # but standard plot indices are fine.
    plt.xticks(np.arange(COLUMN_COUNT))
    plt.yticks([])
    plt.title("Connect Four")
    plt.show()

# --- MAIN GAME LOOP ---

board = create_board()
print_board(board)
draw_board(board)
game_over = False
turn = random.randint(0, 1)

print("\n--- NEW GAME STARTED ---")

while not game_over:
    
    # --- PLAYER TURN ---
    if turn == 0:
        valid_input = False
        while not valid_input:
            user_input = input("Player 1 (Red), choose a column (0-6): ")
            if user_input.isdigit():
                col = int(user_input)
                if 0 <= col < COLUMN_COUNT and is_valid_location(board, col):
                    valid_input = True
                else:
                    print("Invalid move. Try again.")
            else:
                print("Please enter a number.")

        row = get_next_open_row(board, col)
        drop_piece(board, row, col, PLAYER_PIECE)

        if winning_move(board, PLAYER_PIECE):
            print("PLAYER 1 WINS!")
            game_over = True

    # --- AI TURN ---
    else:
        # Simple AI: Pick random valid column
        valid_cols = [c for c in range(COLUMN_COUNT) if is_valid_location(board, c)]
        if not valid_cols:
            print("Draw!")
            break
            
        col = random.choice(valid_cols)
        row = get_next_open_row(board, col)
        drop_piece(board, row, col, AI_PIECE)
        print(f"Computer chooses column {col}")

        if winning_move(board, AI_PIECE):
            print("COMPUTER WINS!")
            game_over = True

    # --- UPDATE DISPLAY ---
    print_board(board)
    draw_board(board)

    turn += 1
    turn = turn % 2

if game_over:
    print("Game Over.")