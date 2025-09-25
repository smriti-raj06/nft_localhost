// "use client";

import PropTypes from "prop-types";
import Link from "next/link";
import { useRouter } from "next/router";

export default function NavItem({ title, href, openNewTab }) {
  const { pathname } = useRouter();
  const isActive = pathname === href;

  return (
    <Link href={href} passHref legacyBehavior>
      {/* Use a simple styled <a> to avoid nested <a> */}
      <a
        target={openNewTab ? "_blank" : undefined}
        style={{
          display: "inline-block",
          margin: "auto 0",
          padding: "8px 16px",
          color: "white",
          textDecoration: isActive ? "underline" : "none",
          textAlign: "center",
          borderRadius: "4px",
          backgroundColor: "#3c52b2",
          cursor: "pointer",
        }}
      >
        {title}
      </a>
    </Link>
  );
}

NavItem.propTypes = {
  title: PropTypes.string.isRequired,
  href: PropTypes.string.isRequired,
  openNewTab: PropTypes.bool,
};
