const { query } = require('../connection');

class Ride {
    constructor(row) {
        this.id = row.id;
        this.customerId = row.customer_id;
        this.customerFirstName = row.customer_first_name;
        this.customerLastName = row.customer_last_name;
        this.customerPhone = row.customer_phone;
        this.src = { lon: Number(row.src_longitude), lat: Number(row.src_latitude) };
        this.dest = { lon: Number(row.dest_longitude), lat: Number(row.dest_latitude) };
        this.distanceKm = Number(row.distance_km);
        this.durationMin = Number(row.duration_min);
        this.fareEstimate = Number(row.fare_estimate);
        this.status = row.status;
        this.acceptedByCaptainId = row.accepted_by_captain_id;
        this.createdAt = row.created_at;
        this.updatedAt = row.updated_at;
    }

    static async create(data) {
        const sql = `
            INSERT INTO rides (
                customer_id, customer_first_name, customer_last_name, customer_phone,
                src_longitude, src_latitude, dest_longitude, dest_latitude,
                distance_km, duration_min, fare_estimate, status
            ) VALUES (
                $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12
            ) RETURNING *
        `;
        const values = [
            data.customerId,
            data.customerFirstName,
            data.customerLastName,
            data.customerPhone,
            data.src.lon,
            data.src.lat,
            data.dest.lon,
            data.dest.lat,
            data.distanceKm,
            data.durationMin,
            data.fareEstimate,
            data.status || 'requested',
        ];
        const result = await query(sql, values);
        return new Ride(result.rows[0]);
    }

    static async listAvailable() {
        const res = await query(`SELECT * FROM rides WHERE status = 'requested' ORDER BY created_at ASC`);
        return res.rows.map(r => new Ride(r));
    }

    static async findById(id) {
        const res = await query(`SELECT * FROM rides WHERE id = $1`, [id]);
        if (res.rowCount === 0) return null;
        return new Ride(res.rows[0]);
    }

    static async acceptRide(rideId, captainUserId) {
        const res = await query(
            `UPDATE rides SET status = 'accepted', accepted_by_captain_id = $2 WHERE id = $1 AND status = 'requested' RETURNING *`,
            [rideId, captainUserId]
        );
        if (res.rowCount === 0) return null;
        return new Ride(res.rows[0]);
    }
}

module.exports = { Ride };