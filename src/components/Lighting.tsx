import { Environment, Lightformer } from '@react-three/drei';

interface LightingProps {
  lightsOn: boolean;
}

export function Lighting({ lightsOn }: LightingProps) {
  return (
    <group name="RoomLighting">
      {/* Local Procedural HDR Environment Reflections (100% offline, zero external assets) */}
      <Environment resolution={256} frames={1}>
        {/* Window Daylight Lightformer */}
        <Lightformer
          form="rect"
          intensity={3.6}
          color="#F3F8FF"
          position={[0.22, 1.4, -3.0]}
          scale={[2.6, 2.5, 1]}
        />
        {/* Tray Ceiling Warm Glow Reflection */}
        <Lightformer
          form="rect"
          intensity={lightsOn ? 2.2 : 0.45}
          color="#FFE2B3"
          position={[0, 2.85, -0.65]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[2.8, 2.8, 1]}
        />
        {/* Soft Warm Room Fill Bounce */}
        <Lightformer
          form="rect"
          intensity={0.95}
          color="#F5EDE0"
          position={[-2.2, 1.4, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[5, 2.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#F5EDE0"
          position={[2.2, 1.4, -0.4]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[5, 2.5, 1]}
        />
      </Environment>

      {/* Ambient & Natural Bounce */}
      <hemisphereLight args={['#F7F9FC', '#D6C6B2', lightsOn ? 0.58 : 0.75]} />
      <ambientLight intensity={lightsOn ? 0.24 : 0.34} color="#FAF6EE" />

      {/* Natural Window Daylight Key Light */}
      <directionalLight
        position={[0.15, 2.75, -3.9]}
        intensity={lightsOn ? 1.55 : 2.1}
        color="#FFF9F0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
        shadow-camera-near={0.4}
        shadow-camera-far={12}
        shadow-camera-left={-3.4}
        shadow-camera-right={3.4}
        shadow-camera-top={3.4}
        shadow-camera-bottom={-1.8}
      />

      {/* Soft Window Daylight Fill Inside Room */}
      <pointLight
        position={[0.22, 1.55, -2.05]}
        intensity={lightsOn ? 1.35 : 1.95}
        distance={7.5}
        decay={1.45}
        color="#F6F9FD"
      />

      {/* Artificial Architectural Lighting (Toggled by Lighting ON/OFF) */}
      {lightsOn && (
        <>
          {/* Modern Chandelier Warm Central Illumination */}
          <pointLight
            position={[0, 2.2, -0.65]}
            intensity={2.6}
            distance={7.5}
            decay={1.45}
            color="#FFE2B3"
          />

          {/* Recessed Tray Cove Soft Warm Uplight */}
          <pointLight
            position={[0, 2.76, -0.65]}
            intensity={1.75}
            distance={5.6}
            decay={1.45}
            color="#FFCF85"
          />

          {/* Left Soffit Recessed Downlights Washing Botanical Paintings */}
          <pointLight position={[-1.72, 2.52, -1.11]} intensity={1.85} distance={4.5} decay={1.55} color="#FFE2B5" />

          {/* Right Soffit Recessed Downlights Washing TV Wall & Slats */}
          <pointLight position={[1.72, 2.52, -0.95]} intensity={1.95} distance={4.8} decay={1.55} color="#FFE2B5" />

          {/* Floating Cabinet Warm Floor Underglow */}
          <pointLight position={[1.78, 0.1, -0.67]} intensity={1.45} distance={3.4} decay={1.75} color="#FFBE6B" />

          {/* Illuminated Display Shelf Warm Alcove Glow */}
          <pointLight position={[1.9, 1.35, 0.37]} intensity={1.35} distance={2.4} decay={1.75} color="#FFCA7E" />

          {/* Entry Zone Warm Downlight */}
          <pointLight position={[0, 2.55, 2.8]} intensity={1.25} distance={5.6} decay={1.6} color="#FFE4BD" />
        </>
      )}
    </group>
  );
}
