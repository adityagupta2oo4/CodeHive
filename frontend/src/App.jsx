import { EmailAuthCredential, signInWithPopup } from 'firebase/auth'
import React from 'react'
import { auth, googleProvider } from '../firebase'

function App() {
  const handleLogin = async () =>{
    const data = await signInWithPopup(auth,googleProvider);
    console.log(data);
    const token = await data.user.getIdToken();
    console.log(token);
  }
  return (
    <div>
      <button onClick={handleLogin}>Continue with google</button>
    </div>
  )
}

export default App