import React from "react";

const Description = ({ description, name }) => {
  return (
    <section className="mt-5">
      <h3 className="pt-3 ps-5">معرفی {name || "نامشخص"}</h3>
      <p className="text-description">
        <span> {description || "نامشخص"}</span>
      </p>
    </section>
  );
};

export default Description;
