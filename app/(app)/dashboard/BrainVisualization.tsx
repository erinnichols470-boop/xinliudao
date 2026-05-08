'use client'
import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

const FRONTAL_KEYWORDS = ['Frontal']

function BrainScene({ progress }: { progress: number }) {
  const { scene } = useGLTF('/brain.glb')
  const groupRef = useRef<THREE.Group>(null)
  const p = progress / 100

  // Auto-center and scale on first load
  useEffect(() => {
    const box = new THREE.Box3().setFromObject(scene)
    const size = box.getSize(new THREE.Vector3())
    const maxDim = Math.max(size.x, size.y, size.z)
    const s = 2.8 / maxDim
    scene.scale.setScalar(s)
    const center = box.getCenter(new THREE.Vector3()).multiplyScalar(s)
    scene.position.set(-center.x, -center.y, -center.z)
  }, [scene])

  // Clone materials once so we can mutate safely
  useEffect(() => {
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (mesh.isMesh && !Array.isArray(mesh.material)) {
        mesh.material = (mesh.material as THREE.MeshStandardMaterial).clone()
      }
    })
  }, [scene])

  // Update materials when progress changes
  useEffect(() => {
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (!mesh.isMesh || Array.isArray(mesh.material)) return
      const mat = mesh.material as THREE.MeshStandardMaterial

      const isFrontal = FRONTAL_KEYWORDS.some(k =>
        mesh.name.includes(k) || (mesh.parent?.name || '').includes(k)
      )

      mat.transparent = true
      mat.depthWrite = !isFrontal || p > 0.8

      if (isFrontal) {
        // 暗钢蓝 → 薄荷绿，与产品色系一致
        const lr = (a: number, b: number) => a + (b - a) * Math.min(1, p * 1.4)
        mat.color.setRGB(lr(0.12, 0.498), lr(0.15, 0.647), lr(0.28, 0.541))
        mat.emissive.setRGB(lr(0, 0.18), lr(0, 0.38), lr(0, 0.26))
        mat.emissiveIntensity = p * 1.8
        mat.opacity = 0.10 + p * 0.90
        mat.roughness = 0.25
        mat.metalness = 0.05
      } else {
        mat.color.setRGB(0.55, 0.60, 0.65)
        mat.emissive.setRGB(0, 0, 0)
        mat.emissiveIntensity = 0
        mat.opacity = 0.06 + p * 0.14   // 最高只到 0.20，始终作为暗背景
        mat.roughness = 0.8
        mat.metalness = 0
      }
      mat.needsUpdate = true
    })
  }, [progress, scene])

  // 慢速自转
  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.28
  })

  return (
    <group ref={groupRef}>
      <primitive object={scene} />
    </group>
  )
}

function Lights({ progress }: { progress: number }) {
  const p = progress / 100
  return (
    <>
      <ambientLight intensity={0.35 + p * 0.25} />
      {/* 前额叶方向主光（左前方） */}
      <pointLight position={[-2, 1, 3]} intensity={0.8 + p * 1.6} color="#7FA58A" />
      {/* 辅助光 */}
      <pointLight position={[2, 2, -2]} intensity={0.4} color="#7A9CB5" />
      <pointLight position={[0, -2, 1]} intensity={0.25} color="#ffffff" />
    </>
  )
}

export default function BrainVisualization({ progress }: { progress: number }) {
  return (
    <div style={{ width: '100%', height: 260, borderRadius: 24, overflow: 'hidden', background: 'transparent' }}>
      <Canvas
        camera={{ position: [0, 0, 4.5], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        <Lights progress={progress} />
        <Suspense fallback={null}>
          <BrainScene progress={progress} />
        </Suspense>
      </Canvas>
    </div>
  )
}
