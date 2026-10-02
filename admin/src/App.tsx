import { Button } from '#components/ui/button'
import Login from './adminComponets/Login'

const App = () => {
  return (
    <div>
      <h1 className="text-green-900 text-center text-9xl">Admin frontend build</h1>
      <Button variant="ghost">Button</Button>
      <Login/>
    </div>
    
  )
}

export default App