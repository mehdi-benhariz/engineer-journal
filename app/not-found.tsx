import { ButtonLink, Kicker } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="shell py-24 lg:py-36">
      <Kicker>ERROR 404</Kicker>
      <h1 className="headline mt-5 text-5xl sm:text-6xl">This page is not in the index</h1>
      <p className="mt-5 max-w-[50ch] text-xl leading-normal text-ink-2">
        The link may be old, or the address may have a typo. Every article and course is listed in the index.
      </p>
      <div className="mt-9">
        <ButtonLink href="/#index" variant="solid">Browse index</ButtonLink>
      </div>
    </div>
  );
}
