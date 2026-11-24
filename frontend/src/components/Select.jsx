/**
 * Standard dropdown component used across the app for consistent styling.
 * Wraps a native <select> so it stays accessible and form-friendly.
 */
export default function Select({ className = '', children, ...props }) {
  return (
    <select className={`form-select ${className}`} {...props}>
      {children}
    </select>
  )
}
