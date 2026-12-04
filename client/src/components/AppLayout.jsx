import NavBar from './NavBar'

export default function AppLayout({ children }) {
  return (
    <div>
      <NavBar />
      <main className="app-main">
        {children}
      </main>
    </div>
  )
}
