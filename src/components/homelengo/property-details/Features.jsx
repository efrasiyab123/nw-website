import React from "react";

/** Şablon "Amenities and features": gruplar sütun sütun. */
export default function Features({ groups }) {
  return (
    <>
      <h5 className="title fw-6">Özellikler</h5>
      <div className="wrap-feature">
        {(groups || []).map((group) => (
          <div className="box-feature" key={group.label}>
            <div className="fw-7 mb-12">{group.label}</div>
            <ul>
              {group.values.map((feature) => (
                <li className="feature-item" key={feature}>
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  );
}
