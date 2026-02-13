import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { db } from './db.js';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

// Get all data formatted like the original JSON
app.get('/api/data', (req, res) => {
    const query = `
        SELECT d.id as day_id, d.date, e.exercise_name, e.category 
        FROM days d 
        LEFT JOIN entries e ON d.id = e.day_id
        ORDER BY d.date ASC
    `;

    db.all(query, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }

        // Group by day
        const result = [];
        const dayMap = new Map();

        rows.forEach(row => {
            if (!dayMap.has(row.date)) {
                dayMap.set(row.date, {
                    date: row.date,
                    exercises: []
                });
                result.push(dayMap.get(row.date));
            }

            if (row.exercise_name) {
                dayMap.get(row.date).exercises.push({
                    name: row.exercise_name,
                    category: row.category
                });
            }
        });

        res.json(result);
    });
});

// Add new entry
app.post('/api/entry', (req, res) => {
    const { date, exercises } = req.body;

    if (!date || !Array.isArray(exercises)) {
        return res.status(400).json({ error: "Invalid input. Date and exercises array required." });
    }

    db.serialize(() => {
        db.run("BEGIN TRANSACTION");

        const insertDay = db.prepare("INSERT OR IGNORE INTO days (date) VALUES (?)");

        insertDay.run(date, function (err) {
            if (err) {
                db.run("ROLLBACK");
                return res.status(500).json({ error: err.message });
            }

            db.get("SELECT id FROM days WHERE date = ?", [date], (err, row) => {
                if (err || !row) {
                    db.run("ROLLBACK");
                    return res.status(500).json({ error: "Failed to retrieve day ID" });
                }

                const dayId = row.id;
                const insertEntry = db.prepare("INSERT INTO entries (day_id, exercise_name, category) VALUES (?, ?, ?)");

                exercises.forEach(ex => {
                    insertEntry.run(dayId, ex.name, ex.category);
                });

                insertEntry.finalize();
                insertDay.finalize();

                db.run("COMMIT", (err) => {
                    if (err) {
                        return res.status(500).json({ error: "Commit failed" });
                    }
                    res.json({ message: "Entry added successfully", date, count: exercises.length });
                });
            });
        });
    });
});

const HOST = '0.0.0.0';

app.listen(PORT, HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
});
