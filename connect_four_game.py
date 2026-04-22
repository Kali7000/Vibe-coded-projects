# Team Members: Vishal Wagh

import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Circle, Rectangle
import random

class ConnectFour:
    def __init__(self):
        self.rows = 6
        self.cols = 7
        self.board = np.zeros((self.rows, self.cols), dtype=int)
        self.current_player = 1
        self.game_over = False
        self.winner = None
        
        # Set up the plot
        plt.ion()
        self.fig, self.ax = plt.subplots(figsize=(10, 8))
        self.setup_plot()
    
    def setup_plot(self):
        """Initialize the visual board"""
        self.ax.clear()
        self.ax.set_xlim(-0.5, self.cols - 0.5)
        self.ax.set_ylim(-0.5, self.rows - 0.5)
        self.ax.set_aspect('equal')
        self.ax.axis('off')
        
        # Draw blue background
        background = Rectangle((-0.5, -0.5), self.cols, self.rows, 
                              facecolor='#0066CC', edgecolor='none')
        self.ax.add_patch(background)
        
        # Draw column numbers at top
        for col in range(self.cols):
            self.ax.text(col, self.rows + 0.2, str(col), 
                        ha='center', va='center', fontsize=20, 
                        fontweight='bold', color='black')
        
        # Draw circles for slots
        for row in range(self.rows):
            for col in range(self.cols):
                circle = Circle((col, row), 0.4, facecolor='white', 
                              edgecolor='black', linewidth=2)
                self.ax.add_patch(circle)
        
        plt.draw()
        plt.pause(0.1)
    
    def update_plot(self):
        """Update the visual board with current state"""
        self.ax.clear()
        self.ax.set_xlim(-0.5, self.cols - 0.5)
        self.ax.set_ylim(-0.5, self.rows - 0.5)
        self.ax.set_aspect('equal')
        self.ax.axis('off')
        
        # Draw blue background
        background = Rectangle((-0.5, -0.5), self.cols, self.rows, 
                              facecolor='#0066CC', edgecolor='none')
        self.ax.add_patch(background)
        
        # Draw column numbers
        for col in range(self.cols):
            self.ax.text(col, self.rows + 0.2, str(col), 
                        ha='center', va='center', fontsize=20, 
                        fontweight='bold', color='black')
        
        # Draw circles with colors based on board state
        for row in range(self.rows):
            for col in range(self.cols):
                if self.board[row][col] == 0:
                    color = 'white'
                elif self.board[row][col] == 1:
                    color = 'red'
                else:
                    color = 'yellow'
                
                circle = Circle((col, row), 0.4, facecolor=color, 
                              edgecolor='black', linewidth=2)
                self.ax.add_patch(circle)
        
        plt.draw()
        plt.pause(0.1)
    
    def display_board(self):
        """Display the board in console"""
        print("\n " + " ".join(str(i) for i in range(self.cols)))
        for row in range(self.rows - 1, -1, -1):
            row_display = "|"
            for col in range(self.cols):
                if self.board[row][col] == 0:
                    row_display += " |"
                else:
                    row_display += str(self.board[row][col]) + "|"
            print(row_display)
        print("-" * (self.cols * 2 + 1))
    
    def is_valid_column(self, col):
        """Check if a column is valid and has space"""
        if col < 0 or col >= self.cols:
            return False
        return self.board[self.rows - 1][col] == 0
    
    def drop_disc(self, col):
        """Drop a disc in the specified column"""
        for row in range(self.rows):
            if self.board[row][col] == 0:
                self.board[row][col] = self.current_player
                return row
        return -1
    
    def check_win(self, row, col):
        """Check if the last move resulted in a win"""
        player = self.board[row][col]
        
        # Check horizontal
        count = 1
        # Check left
        c = col - 1
        while c >= 0 and self.board[row][c] == player:
            count += 1
            c -= 1
        # Check right
        c = col + 1
        while c < self.cols and self.board[row][c] == player:
            count += 1
            c += 1
        if count >= 4:
            return True
        
        # Check vertical
        count = 1
        # Check down
        r = row - 1
        while r >= 0 and self.board[r][col] == player:
            count += 1
            r -= 1
        # Check up
        r = row + 1
        while r < self.rows and self.board[r][col] == player:
            count += 1
            r += 1
        if count >= 4:
            return True
        
        # Check diagonal (bottom-left to top-right)
        count = 1
        # Check down-left
        r, c = row - 1, col - 1
        while r >= 0 and c >= 0 and self.board[r][c] == player:
            count += 1
            r -= 1
            c -= 1
        # Check up-right
        r, c = row + 1, col + 1
        while r < self.rows and c < self.cols and self.board[r][c] == player:
            count += 1
            r += 1
            c += 1
        if count >= 4:
            return True
        
        # Check diagonal (top-left to bottom-right)
        count = 1
        # Check up-left
        r, c = row + 1, col - 1
        while r < self.rows and c >= 0 and self.board[r][c] == player:
            count += 1
            r += 1
            c -= 1
        # Check down-right
        r, c = row - 1, col + 1
        while r >= 0 and c < self.cols and self.board[r][c] == player:
            count += 1
            r -= 1
            c += 1
        if count >= 4:
            return True
        
        return False
    
    def is_board_full(self):
        """Check if the board is completely full"""
        return np.all(self.board[self.rows - 1] != 0)
    
    def computer_move(self):
        """Simple AI for computer player"""
        # Try to win
        for col in range(self.cols):
            if self.is_valid_column(col):
                temp_row = -1
                for row in range(self.rows):
                    if self.board[row][col] == 0:
                        temp_row = row
                        break
                self.board[temp_row][col] = 2
                if self.check_win(temp_row, col):
                    self.board[temp_row][col] = 0
                    return col
                self.board[temp_row][col] = 0
        
        # Try to block opponent
        for col in range(self.cols):
            if self.is_valid_column(col):
                temp_row = -1
                for row in range(self.rows):
                    if self.board[row][col] == 0:
                        temp_row = row
                        break
                self.board[temp_row][col] = 1
                if self.check_win(temp_row, col):
                    self.board[temp_row][col] = 0
                    return col
                self.board[temp_row][col] = 0
        
        # Random valid move
        valid_cols = [col for col in range(self.cols) if self.is_valid_column(col)]
        return random.choice(valid_cols)
    
    def play(self):
        """Main game loop"""
        print("Welcome to Connect Four!")
        print("Player 1 (Red) vs Computer (Yellow)")
        
        self.display_board()
        self.update_plot()
        
        while not self.game_over:
            if self.current_player == 1:
                # Player 1's turn
                while True:
                    try:
                        col = int(input(f"\nPlayer {self.current_player}, choose a column (0-{self.cols-1}): "))
                        if self.is_valid_column(col):
                            break
                        else:
                            print("Invalid column! Please choose a valid column with available space.")
                    except ValueError:
                        print("Invalid input! Please enter a number.")
                
                row = self.drop_disc(col)
            else:
                # Computer's turn
                col = self.computer_move()
                row = self.drop_disc(col)
                print(f"\nComputer chooses column {col}")
            
            self.display_board()
            self.update_plot()
            
            # Check for win
            if self.check_win(row, col):
                self.game_over = True
                self.winner = self.current_player
                if self.current_player == 1:
                    print("\n🎉 Player 1 wins! 🎉")
                else:
                    print("\n🤖 Computer wins! 🤖")
            # Check for draw
            elif self.is_board_full():
                self.game_over = True
                print("\n🤝 It's a draw! 🤝")
            else:
                # Switch player
                self.current_player = 2 if self.current_player == 1 else 1
        
        plt.ioff()
        plt.show()

# Run the game
if __name__ == "__main__":
    game = ConnectFour()
    game.play()