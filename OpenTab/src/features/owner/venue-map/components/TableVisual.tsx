import type { TableShape } from "../../../../entities/venue-map/venueMap.types";
import { getChairPositions } from "../utils/tableGeometry";

type TableVisualProps = {
  number: string;
  shape: TableShape;
  seats: number;
  preview?: boolean;
  activeOrder?: boolean;
};

export function TableVisual({
  number,
  shape,
  seats,
  preview,
  activeOrder,
}: TableVisualProps) {
  const chairs = getChairPositions(shape, seats, preview);

  return (
    <div
      className={[
        "venue-table",
        `venue-table-${shape}`,
        preview ? "venue-table-preview" : "",
        activeOrder ? "venue-table-active-order" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span>{number || "?"}</span>

      {activeOrder && !preview ? <span className="venue-table-order-chip">Otvoren</span> : null}

      <div className="venue-table-chairs">
        {chairs.map((chair, index) => (
          <span
            key={`${chair.left}-${chair.top}-${index}`}
            className="venue-table-chair"
            style={{
              left: chair.left,
              top: chair.top,
            }}
          />
        ))}
      </div>
    </div>
  );
}