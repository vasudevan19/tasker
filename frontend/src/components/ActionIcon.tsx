import React from "react";

const ActionIcon = React.memo((onSelect: { onSelect: () => void }) => {
  return (
    <div onClick={onSelect.onSelect}>
      <svg
        width="24px"
        height="24px"
        viewBox="-2.4 -2.4 28.80 28.80"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        stroke="#5b5b4b"
        transform="rotate(0)"
      >
        <g id="SVGRepo_bgCarrier" stroke-width="0"></g>
        <g
          id="SVGRepo_tracerCarrier"
          stroke-linecap="round"
          stroke-linejoin="round"
        ></g>
        <g id="SVGRepo_iconCarrier">
          {" "}
          <g fill="#5b5b4b">
            {" "}
            <rect width="4" height="4" x="10" y="3" rx="2"></rect>{" "}
            <rect width="4" height="4" x="10" y="10" rx="2"></rect>{" "}
            <rect width="4" height="4" x="10" y="17" rx="2"></rect>{" "}
          </g>{" "}
        </g>
      </svg>
    </div>
  );
});

export default ActionIcon;
