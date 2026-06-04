import { useState } from 'react'
import './App.css'
import { Provider } from 'react-redux'
import { store } from './app.store'

function App() {


  return (
  <Provider store={store}>
    <div className="App">
      <h1>Hello World</h1>
    </div>
  </Provider>
  )
}

export default App
