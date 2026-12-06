// Signing in, the leaderboard profile, the verified record, certificates, and
// deleting the account. The game never needs any of it.

import { Alert, Anchor, Button, Checkbox, CopyButton, Divider, Group, PasswordInput, Select, Stack, Text, TextInput, Title } from '@mantine/core'
import { IconBrandGoogleFilled } from '@tabler/icons-react'
import { useEffect, useState, type ReactElement } from 'react'
import { cleanDisplayName, NAME_RULE } from '../../shared/people'
import { levelName, NATIONS, playName } from '../../shared/schema'
import { useAccount } from '../lib/account'
import { api, ApiError, clock } from '../lib/api'
import { COUNTRY_OPTIONS } from '../lib/countries'
import { currentNation } from '../lib/nation'


/** A first name and initial: a friendlier default than a full name on a public board. */
function suggestName(full: string): string {
  const parts = full.trim().split(/\s+/)
  if (parts.length < 2) return parts[0] ?? ''
  return `${parts[0]} ${parts[parts.length - 1][0]}`
}

/** Email and password, for wrangler dev and the browser drive only. The server refuses it when deployed. */
function DevSignIn(): ReactElement {
  const account = useAccount()
  const [name, setName] = useState('Test Player')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const go = async (kind: 'up' | 'in') => {
    setError(null)
    try {
      if (kind === 'up') await api.passwordSignUp(name, email, password)
      else await api.passwordSignIn(email, password)
      await account.refresh()
    } catch (e) {
      setError((e as Error).message)
    }
  }
  return (
    <Stack gap="xs" className="dev-signin">
      <Text size="xs" fw={700} c="dimmed" tt="uppercase">
        Local development sign-in
      </Text>
      <TextInput label="Name" value={name} onChange={(e) => setName(e.currentTarget.value)} />
      <TextInput label="Email" value={email} onChange={(e) => setEmail(e.currentTarget.value)} />
      <PasswordInput label="Password" value={password} onChange={(e) => setPassword(e.currentTarget.value)} />
      {error && (
        <Text c="red" size="sm">
          {error}
        </Text>
      )}
      <Group>
        <Button variant="default" onClick={() => go('up')}>
          Create test account
        </Button>
        <Button variant="default" onClick={() => go('in')}>
          Sign in with password
        </Button>
      </Group>
    </Stack>
  )
}

function SignedOut({ failed }: { failed: boolean }): ReactElement {
  const account = useAccount()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const h = account.health
  const google = async () => {
    setBusy(true)
    setError(null)
    try {
      await api.googleSignIn()
    } catch (e) {
      setError((e as Error).message)
      setBusy(false)
    }
  }
  return (
    <Stack>
      <Text>
        Sign in to put your wins on the international leaderboard, take the rank equivalency test for a certificate, and keep your record
        across devices. The game itself always works without an account.
      </Text>
      {failed && (
        <Alert color="red" variant="light">
          Sign-in did not finish. Try again.
        </Alert>
      )}
      {account.offline && !h ? (
        <Alert variant="light" color="gray">You look to be offline. The game works offline; signing in needs a connection.</Alert>
      ) : h && !h.accounts ? (
        <Alert variant="light" color="gray">Accounts are not switched on for this server yet.</Alert>
      ) : h && !h.google ? (
        <Alert variant="light" color="gray">Google sign-in is not switched on for this server yet.</Alert>
      ) : (
        <Button leftSection={<IconBrandGoogleFilled size={18} />} onClick={google} loading={busy} size="md">
          Sign in with Google
        </Button>
      )}
      {error && <Text c="red">{error}</Text>}
      {h?.passwordLogin && <DevSignIn />}
      <Text size="xs" c="dimmed">
        We keep your name and email from Google to run your account, and show only the leaderboard name and country you choose. See the{' '}
        <Anchor href="/privacy.html" target="_blank" size="xs">
          privacy policy
        </Anchor>
        .
      </Text>
    </Stack>
  )
}

function ProfileForm(): ReactElement {
  const account = useAccount()
  const me = account.me!
  const [name, setName] = useState(me.profile?.displayName ?? suggestName(me.user.name))
  const [country, setCountry] = useState<string | null>(me.profile ? me.profile.country : me.suggestedCountry)
  const [shown, setShown] = useState(me.profile?.onLeaderboard ?? true)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null)
  const valid = cleanDisplayName(name) !== null

  const save = async () => {
    setBusy(true)
    setNote(null)
    try {
      await api.saveProfile({ displayName: name, country, onLeaderboard: shown })
      await account.refresh()
      setNote({ ok: true, text: 'Saved.' })
    } catch (e) {
      setNote({ ok: false, text: (e as Error).message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Stack gap="xs">
      {!me.profile && (
        <Alert variant="light" color="yellow">
          Choose the name the leaderboard shows. Your email is never shown.
        </Alert>
      )}
      <TextInput
        label="Leaderboard name"
        value={name}
        onChange={(e) => setName(e.currentTarget.value)}
        error={name && !valid ? NAME_RULE : undefined}
        maxLength={30}
      />
      <Select
        label="Country"
        description={!me.profile && me.suggestedCountry ? 'Suggested from your connection. Change it, or clear it to show none.' : undefined}
        placeholder="Not shown"
        data={COUNTRY_OPTIONS}
        value={country}
        onChange={setCountry}
        searchable
        clearable
        nothingFoundMessage="No country by that name"
      />
      <Checkbox label="Show me on the leaderboards" checked={shown} onChange={(e) => setShown(e.currentTarget.checked)} />
      <Group justify="space-between">
        <Text size="sm" c={note?.ok ? 'green' : 'red'} role="status">
          {note?.text}
        </Text>
        <Button onClick={save} loading={busy} disabled={!valid}>
          Save
        </Button>
      </Group>
    </Stack>
  )
}

function SignedIn(): ReactElement {
  const account = useAccount()
  const me = account.me!
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const remove = async () => {
    setBusy(true)
    setError(null)
    try {
      await api.deleteAccount()
      await account.refresh()
    } catch (e) {
      // Better Auth wants a recent sign-in before deleting an account.
      setError(
        e instanceof ApiError && /expired|fresh/i.test(`${e.code} ${e.message}`)
          ? 'For your safety, sign out and sign in again, then delete the account within a day.'
          : (e as Error).message,
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <Stack>
      <Text size="sm">
        Signed in as <strong>{me.user.name}</strong> ({me.user.email})
      </Text>
      <ProfileForm />
      <Divider />
      <div>
        <Title order={4} mb={4}>
          Verified record
        </Title>
        <Text size="sm">
          {me.record.won === 0
            ? 'No verified ranked wins yet. New deals are ranked while you are signed in and online.'
            : `${me.record.won} ranked ${me.record.won === 1 ? 'win' : 'wins'}. Best: ${me.record.best
                .map((b) => `${b.play && b.play !== 'tri' ? `${playName(b.play, currentNation())} ` : ''}${b.level ? levelName(b.level) : `${b.columns} columns`}: ${clock(b.ms)} (${b.moves} moves)`)
                .join(', ')}.`}
        </Text>
      </div>
      <div>
        <Title order={4} mb={4}>
          Certificates
        </Title>
        {me.certificates.length === 0 ? (
          <Text size="sm">None yet. Pass a rank test to earn one.</Text>
        ) : (
          <Stack gap={6}>
            {me.certificates.map((c) => {
              const url = `${window.location.origin}/certificate/${c.token}`
              return (
                <Group key={c.token} justify="space-between" gap="xs" wrap="nowrap" className="cert-row">
                  <Text size="sm">
                    <Anchor href={url} target="_blank" rel="noopener">
                      {c.title}
                    </Anchor>
                    {c.nation !== currentNation() ? ` (${NATIONS.find((n) => n.value === c.nation)?.label ?? c.nation})` : ''}{' '}
                    · {c.score}/{c.total} · {new Date(c.issuedAt).toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </Text>
                  <CopyButton value={url}>
                    {({ copied, copy }) => (
                      <Group gap={6} wrap="nowrap">
                        <span role="status" className="copy-tip copy-tip-start">
                          {copied ? 'Copied' : ''}
                        </span>
                        <Button size="compact-xs" variant="default" onClick={copy}>
                          Copy link<span className="sr-only"> to the {c.title} certificate</span>
                        </Button>
                      </Group>
                    )}
                  </CopyButton>
                </Group>
              )
            })}
          </Stack>
        )}
      </div>
      <Divider />
      <Group justify="space-between">
        <Button variant="default" onClick={() => void account.signOut()}>
          Sign out
        </Button>
        {!confirming && (
          <Button variant="subtle" color="red" onClick={() => setConfirming(true)}>
            Delete account
          </Button>
        )}
      </Group>
      {confirming && (
        <Alert color="red" variant="light" title="Delete your account?">
          <Text size="sm" mb="sm">
            This deletes your account, ranked games, test results and certificates, and certificate links stop working. Games and settings
            on this device stay.
          </Text>
          <Group justify="flex-end">
            <Button variant="default" onClick={() => setConfirming(false)}>
              Keep it
            </Button>
            <Button color="red" onClick={remove} loading={busy}>
              Delete everything
            </Button>
          </Group>
        </Alert>
      )}
      {error && <Text c="red">{error}</Text>}
    </Stack>
  )
}

export function AccountPanel({ signInFailed }: { signInFailed: boolean }): ReactElement {
  const account = useAccount()
  // Pick up a session that arrived while the panel was closed (back from Google).
  useEffect(() => {
    void account.refresh()
  }, [])
  if (!account.ready) return <Text c="dimmed">Checking…</Text>
  return account.me ? <SignedIn /> : <SignedOut failed={signInFailed} />
}
