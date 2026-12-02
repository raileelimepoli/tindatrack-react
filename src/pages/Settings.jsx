import { Button, PageHeading, Panel } from '../components/UI.jsx';
export default function Settings({ prefs, onToggleDark, onToggleView, onReset }) {
    return <div className="space-y-4">
      <PageHeading title="Settings" description="Manage your workspace preferences and demo records."/>
      <Panel>
        <h2 className="font-bold text-lg">Display preferences</h2>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-b border-app-border pb-3 dark:border-night-border">
          <div>
            <p className="font-semibold">Dark mode</p>
            <p className="text-sm text-app-muted dark:text-night-muted">Current: {prefs.isDark ? 'Dark' : 'Light'}</p>
          </div>
          <Button variant="secondary" onClick={onToggleDark}>
            {prefs.isDark ? 'Use light mode' : 'Use dark mode'}
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-semibold">Simple View</p>
            <p className="text-sm text-app-muted dark:text-night-muted">Current: {prefs.isSimpleView ? 'Simple' : 'Full'}</p>
          </div>
          <Button variant="secondary" onClick={onToggleView}>
            {prefs.isSimpleView ? 'Use full view' : 'Use simple view'}
          </Button>
        </div>
      </Panel>
      <Panel>
        <h2 className="font-bold text-lg">Demo data</h2>
        <p className="mt-2 text-sm text-app-muted dark:text-night-muted">Restore the sample products, sales and credit records. This does not affect the original USERDES prototype, Activity 4 or your display preferences.</p>
        <Button variant="danger" className="mt-4" onClick={onReset}>Reset Demo Data</Button>
      </Panel>
      <Panel>
        <h2 className="font-bold text-lg">About TindaTrack</h2>
        <p className="mt-2 text-sm text-app-muted dark:text-night-muted">Connected Store-Owner Edition · WEBPROG Activity 6 · Railee Lime A. Policarpio</p>
        <p className="mt-2 text-sm text-app-muted dark:text-night-muted">Academic, single-tab demo. Do not enter real sensitive information. No backend, authentication or actual payments.</p>
      </Panel>
    </div>;
}
