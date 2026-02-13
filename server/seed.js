import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { db, initDb } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize DB schema
initDb();

const dataPath = path.resolve(__dirname, '../../data.json');

try {
    if (!fs.existsSync(dataPath)) {
        console.error('Data file not found:', dataPath);
        process.exit(1);
    }

    const rawData = fs.readFileSync(dataPath, 'utf-8');
    const jsonData = JSON.parse(rawData);

    console.log(`Found ${jsonData.length} records to import.`);

    db.serialize(() => {
        // Prepare statements
        const insertDay = db.prepare('INSERT OR IGNORE INTO days (date) VALUES (?)');
        const insertEntry = db.prepare('INSERT INTO entries (day_id, exercise_name, category) VALUES (?, ?, ?)');

        // Wrap the entire migration in a Promise to wait for completion
        new Promise((resolve, reject) => {
            db.run("BEGIN TRANSACTION");

            let completed = 0;
            const total = jsonData.length;

            if (total === 0) {
                db.run("COMMIT");
                resolve();
                return;
            }

            jsonData.forEach(record => {
                insertDay.run(record.date, function (err) {
                    if (err) {
                        console.error("Error inserting day:", err);
                        reject(err);
                        return;
                    }

                    db.get('SELECT id FROM days WHERE date = ?', [record.date], (err, row) => {
                        if (err) {
                            console.error("Error fetching day ID:", err);
                            reject(err);
                            return;
                        }

                        if (row) {
                            const dayId = row.id;
                            record.exercises.forEach(ex => {
                                insertEntry.run(dayId, ex.name, ex.category);
                            });
                        }

                        completed++;
                        if (completed === total) {
                            db.run("COMMIT", (err) => {
                                if (err) reject(err);
                                else resolve();
                            });
                        }
                    });
                });
            });
        })
            .then(() => {
                console.log("Data migration completed.");
                insertDay.finalize();
                insertEntry.finalize();
            })
            .catch((err) => {
                console.error("Migration failed:", err);
                db.run("ROLLBACK");
            });
    });

} catch (err) {
    console.error('Error migrating data:', err);
}
