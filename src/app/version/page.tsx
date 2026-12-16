export default function Page() {
  const commitUrl = `https://github.com/fauzikliman/faezi-type/commit/${process.env.NEXT_PUBLIC_COMMIT_ID}`;

  return (
    <div className="flex items-center justify-center">
      <a href={commitUrl}>{commitUrl}</a>
    </div>
  );
}
