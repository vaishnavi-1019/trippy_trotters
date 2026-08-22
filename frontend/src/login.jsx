import { useState } from 'react'
import './login.css'

const readApiResponse = async (response) => {
  const result = await response.json()
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.')
  return result
}

function App({ onAdminLogin, onNormalLogin }) {
  const [mode, setMode] = useState(window.location.hash === '#reset' ? 'reset' : 'login')
  const [registerStep, setRegisterStep] = useState('profile')
  const [resetStep, setResetStep] = useState('identify')
  const [resetDone, setResetDone] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [profile, setProfile] = useState({ firstName: '', lastName: '', email: '', phone: '' })
  const [credentials, setCredentials] = useState({ username: '', password: '', confirmPassword: '' })
  const [resetData, setResetData] = useState({ account: '', password: '', confirmPassword: '' })
  const [registeredUser, setRegisteredUser] = useState(() => {
    try {
      return JSON.parse(window.localStorage.getItem('trippyTrottersUser'))
    } catch {
      return null
    }
  })

  const isRegistering = mode === 'register'
  const isResetting = mode === 'reset'

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    if (isRegistering && registerStep === 'profile') {
      setRegisterStep('credentials')
      return
    }
    if (isRegistering && credentials.password !== credentials.confirmPassword) {
      setError('Passwords need to match before you continue.')
      return
    }
    try {
      const response = await fetch(`/api/auth/${isRegistering ? 'signup' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isRegistering
          ? { name: `${profile.firstName} ${profile.lastName}`, email: profile.email, password: credentials.password, username: credentials.username, mobile: profile.phone }
          : { email: credentials.username, password: credentials.password }),
      })
      const result = await readApiResponse(response)
      window.localStorage.setItem('roamly_user', JSON.stringify(result.user))
      window.localStorage.setItem('roamly_token', result.token)
      if (result.user.email === 'admin123@gmail.com') onAdminLogin?.()
      else onNormalLogin?.()
    } catch (requestError) {
      setError(requestError.message)
      return
    }
    setSubmitted(true)
  }

  function handleResetSubmit(event) {
    event.preventDefault()
    if (resetStep === 'identify') {
      if (!registeredUser || (resetData.account !== registeredUser.username && resetData.account !== registeredUser.email)) {
        setError('We could not find an account with those details.')
        return
      }
      setResetStep('password')
      return
    }
    if (resetData.password !== resetData.confirmPassword) {
      setError('Passwords need to match before you continue.')
      return
    }
    const updatedUser = { ...registeredUser, password: resetData.password }
    window.localStorage.setItem('trippyTrottersUser', JSON.stringify(updatedUser))
    setRegisteredUser(updatedUser)
    setResetDone(true)
  }

  function selectMode(nextMode) {
    setMode(nextMode)
    setRegisterStep('profile')
    setSubmitted(false)
    setShowPassword(false)
    setError('')
  }

  function openReset() {
    setMode('reset')
    setResetStep('identify')
    setResetDone(false)
    setError('')
    setShowPassword(false)
    window.location.hash = 'reset'
  }

  function returnToLogin() {
    selectMode('login')
    window.history.replaceState(null, '', window.location.pathname)
  }

  return (
    <main className="auth-shell">
      <section className="visual-panel" aria-label="trippyTrotters travel inspiration">
        <div className="visual-topline">
          <span className="brand-mark"><span>t</span> trippyTrotters</span>
          <span className="edition-label">"Go where you feel most alive."</span>
        </div>
        <div className="sun-glow" />
        <div className="route-line route-one" />
        <div className="route-line route-two" />
        <div className="visual-copy">
          <p className="eyebrow">A softer way to go</p>
          <h1>Take the scenic<br /><em>route.</em></h1>
          <p className="visual-description">Save the places that make you pause, then find your way back to them.</p>
        </div>
        <div className="visual-footer">
          <span>01</span><span className="footer-rule" /><span>COLLECT / WANDER / RETURN</span>
        </div>
      </section>

      <section className="form-panel">
        <div className="mobile-brand"><span className="brand-mark"><span>t</span> trippyTrotters</span></div>
        <div className="form-content">
          <div className="form-heading">
            <p className="eyebrow">{isResetting ? 'Account recovery' : 'Your next chapter'}</p>
            <h2>{isResetting ? (resetDone ? 'All set.' : resetStep === 'identify' ? 'Find your account.' : 'Choose a new password.') : isRegistering ? (registerStep === 'profile' ? 'Start your journey.' : 'Make it yours.') : 'Welcome back.'}</h2>
            <p>{isResetting ? (resetDone ? 'Your password has been updated securely.' : resetStep === 'identify' ? 'Enter your username or email and we will help you get back in.' : 'Make it memorable, but keep it yours.') : isRegistering ? (registerStep === 'profile' ? 'Create an account and keep every good idea close.' : 'Choose the details you will use to return.') : 'The best trips are the ones you almost forgot about.'}</p>
          </div>

          {!isResetting && <div className="mode-switch" role="tablist" aria-label="Account type">
            <button className={!isRegistering ? 'active' : ''} type="button" onClick={() => selectMode('login')} role="tab" aria-selected={!isRegistering}>Existing user</button>
            <button className={isRegistering ? 'active' : ''} type="button" onClick={() => selectMode('register')} role="tab" aria-selected={isRegistering}>New here</button>
          </div>}

          {isResetting ? (resetDone ? (
            <div className="success-message" role="status">
              <span className="success-icon">&#10003;</span>
              <div><strong>Password updated.</strong><p>Your new password is ready to use.</p></div>
              <button type="button" onClick={returnToLogin}>Return to sign in</button>
            </div>
          ) : (
            <form className="auth-form reset-form" onSubmit={handleResetSubmit}>
              {resetStep === 'identify' ? <label>Username or email<input type="text" placeholder="you@example.com" value={resetData.account} onChange={(event) => setResetData({ ...resetData, account: event.target.value })} required /></label> : <>
                <label>New password
                  <span className="password-wrap"><input type={showPassword ? 'text' : 'password'} placeholder="Create a new password" value={resetData.password} onChange={(event) => { setResetData({ ...resetData, password: event.target.value }); setError('') }} required /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button></span>
                </label>
                <label>Confirm new password<input type={showPassword ? 'text' : 'password'} placeholder="Repeat your new password" value={resetData.confirmPassword} onChange={(event) => { setResetData({ ...resetData, confirmPassword: event.target.value }); setError('') }} required /></label>
              </>}
              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="submit-button" type="submit">{resetStep === 'identify' ? 'Continue' : 'Update password'} <span aria-hidden="true">&#8594;</span></button>
              <button className="back-button" type="button" onClick={resetStep === 'identify' ? returnToLogin : () => { setResetStep('identify'); setError('') }}>&#8592; {resetStep === 'identify' ? 'Back to sign in' : 'Back to account lookup'}</button>
            </form>
          )) : submitted ? (
            <div className="success-message" role="status">
              <span className="success-icon">&#10003;</span>
              <div><strong>{isRegistering ? 'You are on your way.' : 'Welcome back.'}</strong><p>This demo is ready to connect to your Express endpoint.</p></div>
              <button type="button" onClick={() => setSubmitted(false)}>Continue</button>
            </div>
          ) : (
            <form className="auth-form" onSubmit={handleSubmit}>
              {isRegistering && registerStep === 'profile' && <>
                <div className="field-row"><label>First name<input type="text" placeholder="First name" value={profile.firstName} onChange={(event) => setProfile({ ...profile, firstName: event.target.value })} required /></label><label>Last name<input type="text" placeholder="Last name" value={profile.lastName} onChange={(event) => setProfile({ ...profile, lastName: event.target.value })} required /></label></div>
                <label>Email address<input type="email" placeholder="you@example.com" value={profile.email} onChange={(event) => setProfile({ ...profile, email: event.target.value })} required /></label>
                <label>Phone number<input type="tel" placeholder="+1 555 000 0000" value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} required /></label>
              </>}
              {(!isRegistering || registerStep === 'credentials') && <>
                <label>Username<input type="text" placeholder={isRegistering ? 'Choose a username' : 'Your username'} value={credentials.username} onChange={(event) => { setCredentials({ ...credentials, username: event.target.value }); setError('') }} required /></label>
                <label>Password
                  <span className="password-wrap"><input type={showPassword ? 'text' : 'password'} placeholder={isRegistering ? 'Create a password' : 'Enter your password'} value={credentials.password} onChange={(event) => { setCredentials({ ...credentials, password: event.target.value }); setError('') }} required /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? 'Hide' : 'Show'}</button></span>
                </label>
                {isRegistering && <label>Confirm password<input type={showPassword ? 'text' : 'password'} placeholder="Repeat your password" value={credentials.confirmPassword} onChange={(event) => { setCredentials({ ...credentials, confirmPassword: event.target.value }); setError('') }} required /></label>}
              </>}
              {isRegistering && registerStep === 'credentials' && <label className="check-row"><input type="checkbox" required /><span>I agree to the <a href="#terms">terms of getting lost</a>.</span></label>}
              {!isRegistering && <div className="form-meta"><label className="check-row"><input type="checkbox" /><span>Remember me</span></label><button type="button" className="text-link" onClick={openReset}>Forgot password?</button></div>}
              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="submit-button" type="submit">{isRegistering ? (registerStep === 'profile' ? 'Continue to credentials' : 'Create my account') : 'Sign in'} <span aria-hidden="true">&#8594;</span></button>
              {isRegistering && registerStep === 'credentials' && <button className="back-button" type="button" onClick={() => setRegisterStep('profile')}>&#8592; Back to your details</button>}
            </form>
          )}

          <p className="form-footnote">By continuing, you agree to make room for wonder.</p>
        </div>
        <div className="form-corner-note">TRIPPYTROTTERS / AUTH 001</div>
      </section>
    </main>
  )
}

export default App
