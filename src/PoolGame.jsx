import React, { useState, useEffect, useRef } from 'react';
import './PoolGame.css';

const PoolGame = () => {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState(null);
  const [currentPlayer, setCurrentPlayer] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState(null);
  const [dragEnd, setDragEnd] = useState(null);

  // Physics constants
  const FRICTION = 0.985;
  const BALL_RADIUS = 8;
  const CUE_BALL_ID = 0;
  const TABLE_WIDTH = 800;
  const TABLE_HEIGHT = 400;
  const POCKET_RADIUS = 15;

  // Initialize game
  useEffect(() => {
    initializeGame();
  }, []);

  const initializeGame = () => {
    const balls = [];

    // Cue ball (white)
    balls.push({
      id: 0,
      x: 150,
      y: TABLE_HEIGHT / 2,
      vx: 0,
      vy: 0,
      radius: BALL_RADIUS,
      color: '#fff',
      sunk: false,
      mass: 1,
    });

    // Object balls (numbered 1-15) in triangle formation
    const triStart = TABLE_WIDTH - 150;
    const triX = triStart;
    const triY = TABLE_HEIGHT / 2;
    let ballNum = 1;

    for (let row = 0; row < 5; row++) {
      for (let col = 0; col <= row; col++) {
        const x = triX + row * BALL_RADIUS * 2.1;
        const y = triY + (col - row / 2) * BALL_RADIUS * 2.1;

        // Alternate solid/stripe colors
        const isStripe = ballNum > 8;
        const colors = [
          '#FFD700', '#000', '#FF6347', '#000',
          '#00CED1', '#000', '#FFA500', '#000',
          '#FFD700', '#000', '#FF6347', '#000',
          '#00CED1', '#000', '#FFA500',
        ];

        balls.push({
          id: ballNum,
          x,
          y,
          vx: 0,
          vy: 0,
          radius: BALL_RADIUS,
          color: colors[ballNum - 1],
          sunk: false,
          mass: 1,
        });

        ballNum++;
      }
    }

    setGameState({
      balls,
      pockets: [
        { x: 0, y: 0 },
        { x: TABLE_WIDTH / 2, y: 0 },
        { x: TABLE_WIDTH, y: 0 },
        { x: 0, y: TABLE_HEIGHT },
        { x: TABLE_WIDTH / 2, y: TABLE_HEIGHT },
        { x: TABLE_WIDTH, y: TABLE_HEIGHT },
      ],
    });

    setCurrentPlayer(1);
    setGameOver(false);
    setDragging(false);
    setDragStart(null);
    setDragEnd(null);
  };

  // Handle canvas mouse events
  const handleMouseDown = (e) => {
    if (!gameState || gameOver) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const cueBall = gameState.balls[CUE_BALL_ID];
    const distance = Math.hypot(x - cueBall.x, y - cueBall.y);

    if (distance < BALL_RADIUS * 3) {
      setDragging(true);
      setDragStart({ x, y });
      setDragEnd({ x, y });
    }
  };

  const handleMouseMove = (e) => {
    if (!dragging) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setDragEnd({ x, y });
  };

  const handleMouseUp = (e) => {
    if (!dragging || !dragStart || !dragEnd) {
      setDragging(false);
      return;
    }

    // Apply force based on drag
    const force = {
      x: dragStart.x - dragEnd.x,
      y: dragStart.y - dragEnd.y,
    };

    const magnitude = Math.hypot(force.x, force.y);
    if (magnitude > 5) {
      const cueBall = gameState.balls[CUE_BALL_ID];
      const speed = magnitude * 0.5;
      cueBall.vx = (force.x / magnitude) * speed;
      cueBall.vy = (force.y / magnitude) * speed;
    }

    setDragging(false);
    setDragStart(null);
    setDragEnd(null);
  };

  // Physics simulation
  useEffect(() => {
    if (!gameState || gameOver) return;

    const animationFrameId = requestAnimationFrame(() => {
      const updatedBalls = gameState.balls.map((ball) => ({
        ...ball,
        vx: ball.vx * FRICTION,
        vy: ball.vy * FRICTION,
        x: ball.x + ball.vx,
        y: ball.y + ball.vy,
      }));

      // Wall collisions
      updatedBalls.forEach((ball) => {
        if (ball.sunk) return;

        if (ball.x - ball.radius < 0) {
          ball.x = ball.radius;
          ball.vx = -ball.vx * 0.9;
        }
        if (ball.x + ball.radius > TABLE_WIDTH) {
          ball.x = TABLE_WIDTH - ball.radius;
          ball.vx = -ball.vx * 0.9;
        }
        if (ball.y - ball.radius < 0) {
          ball.y = ball.radius;
          ball.vy = -ball.vy * 0.9;
        }
        if (ball.y + ball.radius > TABLE_HEIGHT) {
          ball.y = TABLE_HEIGHT - ball.radius;
          ball.vy = -ball.vy * 0.9;
        }
      });

      // Pocket collisions
      gameState.pockets.forEach((pocket) => {
        updatedBalls.forEach((ball) => {
          if (ball.sunk) return;

          const dx = ball.x - pocket.x;
          const dy = ball.y - pocket.y;
          const distance = Math.hypot(dx, dy);

          if (distance < POCKET_RADIUS) {
            ball.sunk = true;
            ball.vx = 0;
            ball.vy = 0;
          }
        });
      });

      // Ball-to-ball collisions
      for (let i = 0; i < updatedBalls.length; i++) {
        for (let j = i + 1; j < updatedBalls.length; j++) {
          const ballA = updatedBalls[i];
          const ballB = updatedBalls[j];

          if (ballA.sunk || ballB.sunk) continue;

          const dx = ballB.x - ballA.x;
          const dy = ballB.y - ballA.y;
          const distance = Math.hypot(dx, dy);
          const minDistance = ballA.radius + ballB.radius;

          if (distance < minDistance) {
            // Collision response
            const angle = Math.atan2(dy, dx);
            const sin = Math.sin(angle);
            const cos = Math.cos(angle);

            // Rotate velocities
            const vx1 = ballA.vx * cos + ballA.vy * sin;
            const vy1 = ballA.vy * cos - ballA.vx * sin;
            const vx2 = ballB.vx * cos + ballB.vy * sin;
            const vy2 = ballB.vy * cos - ballB.vx * sin;

            // Exchange x velocities
            const temp = vx1;
            const newVx1 = vx2 * 0.9;
            const newVx2 = temp * 0.9;

            // Rotate back
            ballA.vx = newVx1 * cos - vy1 * sin;
            ballA.vy = vy1 * cos + newVx1 * sin;
            ballB.vx = newVx2 * cos - vy2 * sin;
            ballB.vy = vy2 * cos + newVx2 * sin;

            // Separate balls
            const overlap = minDistance - distance;
            const moveX = (overlap / 2) * cos;
            const moveY = (overlap / 2) * sin;
            ballA.x -= moveX;
            ballA.y -= moveY;
            ballB.x += moveX;
            ballB.y += moveY;
          }
        }
      }

      setGameState((prev) => ({
        ...prev,
        balls: updatedBalls,
      }));

      // Check if all balls have stopped
      const allStopped = updatedBalls.every(
        (ball) => Math.hypot(ball.vx, ball.vy) < 0.1
      );

      if (allStopped && !dragging) {
        // Turn ends automatically when all balls stop
        setCurrentPlayer((prev) => (prev === 1 ? 2 : 1));
      }
    });

    return () => cancelAnimationFrame(animationFrameId);
  }, [gameState, gameOver, dragging]);

  // Canvas rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !gameState) return;

    const ctx = canvas.getContext('2d');

    // Clear canvas (green felt)
    ctx.fillStyle = '#1a5f1a';
    ctx.fillRect(0, 0, TABLE_WIDTH, TABLE_HEIGHT);

    // Draw pockets
    ctx.fillStyle = '#000';
    gameState.pockets.forEach((pocket) => {
      ctx.beginPath();
      ctx.arc(pocket.x, pocket.y, POCKET_RADIUS, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw balls
    gameState.balls.forEach((ball) => {
      if (ball.sunk) return;

      ctx.fillStyle = ball.color;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#333';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Ball number
      if (ball.id > 0) {
        ctx.fillStyle = '#000';
        ctx.font = 'bold 10px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ball.id.toString(), ball.x, ball.y);
      }
    });

    // Draw cue stick if dragging
    if (dragging && dragStart && dragEnd) {
      const cueBall = gameState.balls[CUE_BALL_ID];
      const dx = dragEnd.x - dragStart.x;
      const dy = dragEnd.y - dragStart.y;
      const length = Math.hypot(dx, dy);

      if (length > 0) {
        const angle = Math.atan2(dy, dx);
        const cueX = cueBall.x - Math.cos(angle) * 50;
        const cueY = cueBall.y - Math.sin(angle) * 50;

        ctx.strokeStyle = '#8B4513';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cueX, cueY);
        ctx.lineTo(cueBall.x, cueBall.y);
        ctx.stroke();

        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.beginPath();
        ctx.moveTo(cueBall.x, cueBall.y);
        ctx.lineTo(dragEnd.x, dragEnd.y);
        ctx.stroke();
      }
    }
  }, [gameState, dragging, dragStart, dragEnd]);

  return (
    <div className="pool-game-container">
      <h1>🎱 Pool/Billiards Game</h1>

      <div className="game-info">
        <div className="player-indicator">
          <span className="label">Current Player:</span>
          <span className={`player-badge player-${currentPlayer}`}>
            Player {currentPlayer}
          </span>
        </div>
        <button className="reset-btn" onClick={initializeGame}>
          ↻ New Game
        </button>
      </div>

      <div className="canvas-wrapper">
        <canvas
          ref={canvasRef}
          width={TABLE_WIDTH}
          height={TABLE_HEIGHT}
          className="pool-canvas"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        />
      </div>

      <div className="instructions">
        <h3>How to Play:</h3>
        <ul>
          <li><strong>Drag</strong> the cue stick backwards (on the white ball) to aim and set power</li>
          <li><strong>Release</strong> to shoot</li>
          <li>Take turns - alternate after all balls stop moving</li>
          <li>Sink balls into the pockets at table corners and sides</li>
          <li>Click "New Game" to restart</li>
        </ul>
      </div>
    </div>
  );
};

export default PoolGame;
