export function ChallengeFields() {
  return (
    <>
      <label>Challenge title<input required name="challenge" maxLength={80} /></label>
      <label>Prompt<textarea required name="prompt" rows={4} maxLength={3000} placeholder="What should players solve?" /></label>
      <label>Flag
        <input type="password" autoComplete="new-password" required name="flag" maxLength={256} spellCheck={false} />
        <small>Flags are case-sensitive. Save a copy before publishing.</small>
      </label>
      <label>Points<input name="points" type="number" required min={1} max={1000} defaultValue={100} /></label>
    </>
  );
}
