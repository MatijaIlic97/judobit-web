import { getSession } from "@/lib/session";
import Link from "next/link";
import React from "react";

const CompetitionsLink = async () => {
  const session = await getSession();
  return (
    <div className="flex items-center">
      {!session || !session.user ? (
        <>
        </>
      ) : (
        <>
          <Link href={"/competitions"}>Competitions</Link>
        </>
      )}
    </div>
  );
};

export default CompetitionsLink;
