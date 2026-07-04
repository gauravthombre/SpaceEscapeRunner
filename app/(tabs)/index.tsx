import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, StatusBar, Dimensions, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const SHIP_WIDTH = 60;
const SHIP_HEIGHT = 60;
const SHIP_BOTTOM_OFFSET = 140;
const MOVE_STEP = 30;

const ASTEROID_SIZE = 44;
const FALL_SPEED = 6;
const TICK_INTERVAL = 30;

const HIGH_SCORE_KEY = 'SPACE_ESCAPE_HIGH_SCORE';

export default function HomeScreen() {
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [gameOver, setGameOver] = useState<boolean>(false);

  const [shipX, setShipX] = useState<number>(SCREEN_WIDTH / 2 - SHIP_WIDTH / 2);
  const [asteroidX, setAsteroidX] = useState<number>(0);
  const [asteroidY, setAsteroidY] = useState<number>(-ASTEROID_SIZE);

  const shipXRef = useRef(shipX);
  useEffect(() => {
    shipXRef.current = shipX;
  }, [shipX]);

  // ---- Animated values (drive smooth visuals, separate from game-logic state) ----
  const shipAnim = useRef(new Animated.Value(shipX)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0.4)).current;

  // Smoothly slide the ship to its new X position whenever shipX changes
  useEffect(() => {
    Animated.spring(shipAnim, {
      toValue: shipX,
      useNativeDriver: false, // we're animating "left", a layout property, so native driver isn't supported
      speed: 16,
      bounciness: 6,
    }).start();
  }, [shipX]);

  // Continuous asteroid rotation loop (starts once, runs forever)
  useEffect(() => {
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  // Pulsing cockpit glow loop
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const rotateInterpolate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // ---- High score load/save (unchanged logic) ----
  useEffect(() => {
    const loadHighScore = async () => {
      try {
        const savedValue = await AsyncStorage.getItem(HIGH_SCORE_KEY);
        if (savedValue !== null) setHighScore(parseInt(savedValue, 10));
      } catch (error) {
        console.log('Failed to load high score:', error);
      }
    };
    loadHighScore();
  }, []);

  useEffect(() => {
    if (gameOver && score > highScore) {
      setHighScore(score);
      AsyncStorage.setItem(HIGH_SCORE_KEY, score.toString()).catch((error) =>
        console.log('Failed to save high score:', error)
      );
    }
  }, [gameOver]);

  const getRandomX = () => Math.floor(Math.random() * (SCREEN_WIDTH - ASTEROID_SIZE));

  const handleStartGame = () => {
    setScore(0);
    setGameOver(false);
    setShipX(SCREEN_WIDTH / 2 - SHIP_WIDTH / 2);
    setAsteroidX(getRandomX());
    setAsteroidY(-ASTEROID_SIZE);
    setIsPlaying(true);
  };

  const moveLeft = () => {
    if (!isPlaying || gameOver) return;
    setShipX((prevX) => Math.max(prevX - MOVE_STEP, 0));
  };

  const moveRight = () => {
    if (!isPlaying || gameOver) return;
    setShipX((prevX) => Math.min(prevX + MOVE_STEP, SCREEN_WIDTH - SHIP_WIDTH));
  };

  useEffect(() => {
    if (!isPlaying || gameOver) return;

    const intervalId = setInterval(() => {
      setAsteroidY((prevY) => {
        const newY = prevY + FALL_SPEED;

        const shipLeft = shipXRef.current;
        const shipRight = shipLeft + SHIP_WIDTH;
        const shipTop = SCREEN_HEIGHT - SHIP_BOTTOM_OFFSET - SHIP_HEIGHT;
        const shipBottom = SCREEN_HEIGHT - SHIP_BOTTOM_OFFSET;

        const asteroidLeft = asteroidX;
        const asteroidRight = asteroidX + ASTEROID_SIZE;
        const asteroidTop = newY;
        const asteroidBottom = newY + ASTEROID_SIZE;

        const horizontalOverlap = asteroidLeft < shipRight && asteroidRight > shipLeft;
        const verticalOverlap = asteroidBottom > shipTop && asteroidTop < shipBottom;

        if (horizontalOverlap && verticalOverlap) {
          setGameOver(true);
          setIsPlaying(false);
          return newY;
        }

        if (newY > SCREEN_HEIGHT) {
          setScore((prevScore) => prevScore + 1);
          setAsteroidX(getRandomX());
          return -ASTEROID_SIZE;
        }

        return newY;
      });
    }, TICK_INTERVAL);

    return () => clearInterval(intervalId);
  }, [isPlaying, gameOver, asteroidX]);

  return (
    <LinearGradient
      colors={['#0B0E1F', '#151A38', '#1E1440']}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" />

      <Text style={styles.title}>Space Escape Runner</Text>

      <View style={styles.scoreRow}>
        <LinearGradient colors={['#1A1F3A', '#232B52']} style={styles.scoreBox}>
          <Text style={styles.scoreLabel}>Score</Text>
          <Text style={styles.scoreValue}>{score}</Text>
        </LinearGradient>

        <LinearGradient colors={['#1A1F3A', '#232B52']} style={styles.scoreBox}>
          <Text style={styles.scoreLabel}>High Score</Text>
          <Text style={styles.highScoreValue}>{highScore}</Text>
        </LinearGradient>
      </View>

      <TouchableOpacity onPress={handleStartGame} activeOpacity={0.85}>
        <LinearGradient colors={['#8E6CFF', '#6C5CE7']} style={styles.button}>
          <Text style={styles.buttonText}>
            {isPlaying ? 'Restart Game' : 'Start Game'}
          </Text>
        </LinearGradient>
      </TouchableOpacity>

      {(isPlaying || gameOver) && (
        <Animated.View
          style={[
            styles.asteroid,
            {
              top: asteroidY,
              left: asteroidX,
              transform: [{ rotate: rotateInterpolate }],
            },
          ]}
        >
          <LinearGradient colors={['#A6795F', '#6B4A34']} style={styles.asteroidGradient}>
            <View style={styles.craterOne} />
            <View style={styles.craterTwo} />
            <View style={styles.craterThree} />
          </LinearGradient>
        </Animated.View>
      )}

      <Animated.View style={[styles.spaceship, { left: shipAnim }]}>
        <Animated.View style={[styles.cockpit, { opacity: glowAnim }]} />
        <LinearGradient colors={['#F2F4FF', '#C4CBEE']} style={styles.body} />
        <View style={styles.finLeft} />
        <View style={styles.finRight} />
        <View style={styles.thruster} />
      </Animated.View>

      <View style={styles.controlsRow}>
        <TouchableOpacity onPress={moveLeft} activeOpacity={0.7} style={styles.controlButton}>
          <Text style={styles.controlButtonText}>◀</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={moveRight} activeOpacity={0.7} style={styles.controlButton}>
          <Text style={styles.controlButtonText}>▶</Text>
        </TouchableOpacity>
      </View>

      {gameOver && (
        <View style={styles.gameOverOverlay}>
          <Text style={styles.gameOverText}>GAME OVER</Text>
          <Text style={styles.finalScoreText}>Final Score: {score}</Text>
          <Text style={styles.finalHighScoreText}>High Score: {highScore}</Text>

          <TouchableOpacity onPress={handleStartGame} activeOpacity={0.85}>
            <LinearGradient colors={['#8E6CFF', '#6C5CE7']} style={styles.restartButton}>
              <Text style={styles.buttonText}>Restart Game</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 30,
    letterSpacing: 1,
    textShadowColor: 'rgba(108, 92, 231, 0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  scoreRow: { flexDirection: 'row', gap: 12, marginBottom: 36 },
  scoreBox: {
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 26,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3A4570',
  },
  scoreLabel: {
    fontSize: 12,
    color: '#8A93C7',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  scoreValue: { fontSize: 36, fontWeight: 'bold', color: '#00E0FF' },
  highScoreValue: { fontSize: 36, fontWeight: 'bold', color: '#FFD93D' },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 30,
    shadowColor: '#6C5CE7',
    shadowOpacity: 0.6,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  buttonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '600' },

  spaceship: {
    position: 'absolute',
    bottom: SHIP_BOTTOM_OFFSET,
    width: 60,
    height: 66,
    alignItems: 'center',
  },
  cockpit: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#00E0FF',
    position: 'absolute',
    top: 0,
    zIndex: 2,
    shadowColor: '#00E0FF',
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  body: {
    width: 28,
    height: 42,
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
    position: 'absolute',
    top: 8,
    zIndex: 1,
  },
  finLeft: {
    width: 14,
    height: 24,
    backgroundColor: '#6C5CE7',
    position: 'absolute',
    bottom: 6,
    left: 3,
    borderBottomLeftRadius: 6,
    transform: [{ skewY: '20deg' }],
  },
  finRight: {
    width: 14,
    height: 24,
    backgroundColor: '#6C5CE7',
    position: 'absolute',
    bottom: 6,
    right: 3,
    borderBottomRightRadius: 6,
    transform: [{ skewY: '-20deg' }],
  },
  thruster: {
    width: 10,
    height: 12,
    backgroundColor: '#FF8A3D',
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
    position: 'absolute',
    bottom: -8,
  },

  asteroid: {
    position: 'absolute',
    width: ASTEROID_SIZE,
    height: ASTEROID_SIZE,
  },
  asteroidGradient: {
    width: '100%',
    height: '100%',
    borderRadius: ASTEROID_SIZE / 2,
    borderWidth: 2,
    borderColor: '#5A3F2C',
  },
  craterOne: { position: 'absolute', width: 9, height: 9, borderRadius: 4.5, backgroundColor: '#4A3323', top: 8, left: 10 },
  craterTwo: { position: 'absolute', width: 6, height: 6, borderRadius: 3, backgroundColor: '#4A3323', top: 22, left: 24 },
  craterThree: { position: 'absolute', width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#4A3323', top: 14, left: 26 },

  controlsRow: {
    position: 'absolute',
    bottom: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '70%',
  },
  controlButton: {
    backgroundColor: 'rgba(26, 31, 58, 0.9)',
    borderWidth: 1,
    borderColor: '#3A4570',
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlButtonText: { color: '#FFFFFF', fontSize: 24, fontWeight: '700' },

  gameOverOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(11, 14, 31, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gameOverText: {
    fontSize: 40, fontWeight: 'bold', color: '#FF4C4C', marginBottom: 16, letterSpacing: 2,
    textShadowColor: 'rgba(255, 76, 76, 0.6)', textShadowRadius: 14,
  },
  finalScoreText: { fontSize: 20, color: '#FFFFFF', marginBottom: 4 },
  finalHighScoreText: { fontSize: 16, color: '#FFD93D', marginBottom: 30 },
  restartButton: { paddingVertical: 14, paddingHorizontal: 40, borderRadius: 30 },});