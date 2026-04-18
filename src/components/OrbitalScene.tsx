import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import type { Group, Mesh } from 'three'
import { AdditiveBlending, MathUtils } from 'three'

type PerformanceSample = {
  fps: number
  frameTime: number
  drawCalls: number
  triangles: number
}

type AnimatedFormsProps = {
  onPerformanceSample?: (sample: PerformanceSample) => void
}

function pseudoRandom(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

function Starfield() {
  const positions = useMemo(() => {
    const points = new Float32Array(220 * 3)

    for (let index = 0; index < points.length; index += 3) {
      points[index] = (pseudoRandom(index + 1) - 0.5) * 12
      points[index + 1] = (pseudoRandom(index + 2) - 0.5) * 8
      points[index + 2] = (pseudoRandom(index + 3) - 0.5) * 8
    }

    return points
  }, [])

  return (
    <points rotation={[0.1, 0.2, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color="#bfe7ff"
        size={0.045}
        sizeAttenuation
        transparent
        opacity={0.95}
        blending={AdditiveBlending}
        depthWrite={false}
      />
    </points>
  )
}

function AnimatedForms({ onPerformanceSample }: AnimatedFormsProps) {
  const coreRef = useRef<Mesh>(null)
  const ringRef = useRef<Mesh>(null)
  const outerRingRef = useRef<Mesh>(null)
  const pulseRingRef = useRef<Mesh>(null)
  const sparkOneRef = useRef<Mesh>(null)
  const sparkTwoRef = useRef<Mesh>(null)
  const clusterRef = useRef<Group>(null)
  const sampleRef = useRef({ frames: 0, lastTime: 0 })

  useFrame((state, delta) => {
    const elapsed = state.clock.getElapsedTime()
    const pointerX = state.pointer.x
    const pointerY = state.pointer.y
    const targetRotationX = pointerY * 0.45
    const targetRotationY = pointerX * 0.65
    const targetCameraX = pointerX * 0.7
    const targetCameraY = pointerY * 0.45

    sampleRef.current.frames += 1

    if (elapsed - sampleRef.current.lastTime >= 0.35) {
      const seconds = elapsed - sampleRef.current.lastTime || 0.35
      const fps = Math.round(sampleRef.current.frames / seconds)

      onPerformanceSample?.({
        fps,
        frameTime: Number((1000 / Math.max(fps, 1)).toFixed(1)),
        drawCalls: state.gl.info.render.calls,
        triangles: state.gl.info.render.triangles,
      })

      sampleRef.current.frames = 0
      sampleRef.current.lastTime = elapsed
    }

    state.camera.position.x = MathUtils.lerp(state.camera.position.x, targetCameraX, 0.05)
    state.camera.position.y = MathUtils.lerp(state.camera.position.y, targetCameraY, 0.05)
    state.camera.lookAt(0, 0, 0)

    if (clusterRef.current) {
      clusterRef.current.rotation.x = MathUtils.lerp(
        clusterRef.current.rotation.x,
        targetRotationX,
        0.08,
      )
      clusterRef.current.rotation.y = MathUtils.lerp(
        clusterRef.current.rotation.y,
        targetRotationY + elapsed * 0.18,
        0.08,
      )
    }

    if (coreRef.current) {
      coreRef.current.rotation.x += delta * 0.3
      coreRef.current.rotation.y += delta * 0.42
      coreRef.current.position.y = Math.sin(elapsed * 1.4) * 0.18
      const coreScale = 1 + Math.abs(pointerX) * 0.06 + Math.abs(pointerY) * 0.04
      coreRef.current.scale.setScalar(MathUtils.lerp(coreRef.current.scale.x, coreScale, 0.08))
    }

    if (ringRef.current) {
      ringRef.current.rotation.x += delta * 0.2
      ringRef.current.rotation.z += delta * 0.35
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.y -= delta * 0.16
      outerRingRef.current.rotation.z += delta * 0.24
    }

    if (pulseRingRef.current) {
      pulseRingRef.current.rotation.x -= delta * 0.22
      pulseRingRef.current.rotation.y += delta * 0.18
      const pulseScale = 1 + (Math.sin(elapsed * 2.3) + 1) * 0.035
      pulseRingRef.current.scale.setScalar(pulseScale)
    }

    if (sparkOneRef.current) {
      sparkOneRef.current.position.y = 1.5 + Math.sin(elapsed * 1.8) * 0.2
      sparkOneRef.current.position.x = -2.6 + Math.cos(elapsed * 1.2) * 0.12
    }

    if (sparkTwoRef.current) {
      sparkTwoRef.current.position.y = -1.8 + Math.cos(elapsed * 1.6) * 0.16
      sparkTwoRef.current.position.x = 2.4 + Math.sin(elapsed * 1.1) * 0.1
    }
  })

  return (
    <group ref={clusterRef}>
      <Starfield />
      <mesh ref={coreRef} rotation={[0.45, 0.7, 0.1]}>
        <icosahedronGeometry args={[1.7, 1]} />
        <meshPhysicalMaterial
          color="#ffd3a5"
          emissive="#8cc7ff"
          emissiveIntensity={0.22}
          roughness={0.14}
          metalness={0.55}
          transmission={0.18}
          thickness={1.2}
          clearcoat={1}
        />
      </mesh>
      <mesh ref={ringRef} rotation={[1.1, 0.2, 0.6]}>
        <torusGeometry args={[2.7, 0.045, 16, 220]} />
        <meshStandardMaterial color="#7ee7ff" emissive="#7ee7ff" emissiveIntensity={1.1} />
      </mesh>
      <mesh ref={outerRingRef} rotation={[0.2, 1.2, 1]}>
        <torusGeometry args={[3.3, 0.03, 16, 220]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.7} />
      </mesh>
      <mesh ref={pulseRingRef} rotation={[0.9, 0.4, 1.4]}>
        <torusGeometry args={[2.15, 0.08, 24, 180]} />
        <meshPhysicalMaterial
          color="#f5fbff"
          emissive="#7ee7ff"
          emissiveIntensity={0.85}
          roughness={0.2}
          metalness={0.5}
          transparent
          opacity={0.72}
        />
      </mesh>
      <mesh ref={sparkOneRef} position={[-2.6, 1.5, -1]}>
        <sphereGeometry args={[0.24, 32, 32]} />
        <meshStandardMaterial color="#ffe27a" emissive="#ffe27a" emissiveIntensity={1.4} />
      </mesh>
      <mesh ref={sparkTwoRef} position={[2.4, -1.8, 0.5]}>
        <sphereGeometry args={[0.14, 32, 32]} />
        <meshStandardMaterial color="#7ee7ff" emissive="#7ee7ff" emissiveIntensity={1.4} />
      </mesh>
    </group>
  )
}

type OrbitalSceneProps = {
  onPerformanceSample?: (sample: PerformanceSample) => void
}

function OrbitalScene({ onPerformanceSample }: OrbitalSceneProps) {
  return (
    <Canvas
      dpr={[1, 1.8]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 7], fov: 45 }}
    >
      <color attach="background" args={['#000000']} />
      <fog attach="fog" args={['#000000', 8, 18]} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 5, 3]} intensity={2.6} color="#ffd8a8" />
      <pointLight position={[-4, -2, 4]} intensity={2.4} color="#7ee7ff" />
      <pointLight position={[0, 2, -3]} intensity={1.3} color="#ffffff" />
      <AnimatedForms onPerformanceSample={onPerformanceSample} />
    </Canvas>
  )
}

export default OrbitalScene
