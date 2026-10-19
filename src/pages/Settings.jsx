import config from '../config.js'
import { useStored } from '../lib/store.js'

function Field({ label, k, def, type = 'text', placeholder }) {
  const [v, setV] = useStored(k, def)
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input className="input text-lg" type={type} value={v} placeholder={placeholder} onChange={(e) => setV(e.target.value)} />
    </label>
  )
}

function Toggle({ label, k, def }) {
  const [v, setV] = useStored(k, def)
  return (
    <button className="btn" onClick={() => setV(!v)}>
      {label}: {v ? 'on' : 'off'}
    </button>
  )
}

export default function Settings({ hands, setHands, handStatus, preview, setPreview }) {
  const [units, setUnits] = useStored('units', config.units)
  return (
    <div className="max-w-3xl mx-auto space-y-8 h-full overflow-y-auto pr-2">
      <div className="label">Settings</div>

      <div className="space-y-3">
        <div className="text-2xl">Hand tracking</div>
        <p className="dim">
          Uses the webcam in this browser only. Point with your index finger to move the cursor, pinch to click,
          sweep your hand left or right to change page.
        </p>
        <div className="flex gap-3 flex-wrap items-center">
          <button className="btn" onClick={() => setHands(!hands)}>{hands ? 'Turn off camera' : 'Turn on camera'}</button>
          <button className="btn" onClick={() => setPreview(!preview)}>Preview: {preview ? 'on' : 'off'}</button>
          <span className="dim text-sm">{handStatus}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <Field label="Your name" k="name" def={config.name} placeholder="Shown in the greeting" />
        <Field label="Calendar .ics URL" k="calendarUrl" def={config.calendarUrl} placeholder="https://..." />
        <div className="flex gap-3 items-end flex-wrap">
          <button className="btn" onClick={() => setUnits(units === 'celsius' ? 'fahrenheit' : 'celsius')}>
            Units: {units === 'celsius' ? 'C' : 'F'}
          </button>
          <Toggle label="24h clock" k="clock24" def={config.clock24} />
          <Toggle label="Spoken replies" k="voice" def={true} />
        </div>
      </div>

      <div className="space-y-3">
        <div className="text-2xl">Language model (optional)</div>
        <p className="dim">
          Any OpenAI compatible endpoint. The key stays in this browser's localStorage and is only sent to the URL
          below. Without it the assistant uses its built-in answers.
        </p>
        <div className="grid grid-cols-2 gap-6">
          <Field label="Base URL" k="llmBase" def="" placeholder="https://api.openai.com/v1" />
          <Field label="Model" k="llmModel" def="" placeholder="gpt-4o-mini" />
          <Field label="API key" k="llmKey" def="" type="password" placeholder="sk-..." />
        </div>
      </div>

      <p className="dim text-sm pb-8">Keyboard: left and right arrows or 1, 2, 3 switch pages. F toggles fullscreen.</p>
    </div>
  )
}
