export default function CatDot({ color, nombre, size = 40 }) {
  return (
    <span className="cat-dot" style={{ background: color, width: size, height: size, fontSize: size * 0.42 }}>
      {nombre.charAt(0)}
    </span>
  )
}
