import db from './db.js';

/**
 * Signs a user up as a volunteer for a project.
 * The primary key (user_id, project_id) means a duplicate sign-up is ignored.
 * @param {number} userId - The id of the logged-in user.
 * @param {number|string} projectId - The id of the project.
 * @returns {boolean} True if a new sign-up was created, false if the user was already signed up.
 */
const addVolunteer = async (userId, projectId) => {
    const query = `
        INSERT INTO volunteer (user_id, project_id)
        VALUES ($1, $2)
        ON CONFLICT (user_id, project_id) DO NOTHING
    `;
    const queryParams = [userId, projectId];

    const result = await db.query(query, queryParams);

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Volunteer sign-up rows added:', result.rowCount);
    }

    return result.rowCount > 0;
};

/**
 * Removes a user from a project's volunteers.
 * @param {number} userId - The id of the logged-in user.
 * @param {number|string} projectId - The id of the project.
 * @returns {boolean} True if a sign-up was removed, false if there was nothing to remove.
 */
const removeVolunteer = async (userId, projectId) => {
    const query = `
        DELETE FROM volunteer
        WHERE user_id = $1 AND project_id = $2
    `;
    const queryParams = [userId, projectId];

    const result = await db.query(query, queryParams);

    if (process.env.ENABLE_SQL_LOGGING === 'true') {
        console.log('Volunteer sign-up rows removed:', result.rowCount);
    }

    return result.rowCount > 0;
};

/**
 * Checks whether a user is already volunteering for a project.
 * @returns {boolean} True if the user is a volunteer for the project.
 */
const isUserVolunteer = async (userId, projectId) => {
    const query = `
        SELECT 1
        FROM volunteer
        WHERE user_id = $1 AND project_id = $2
    `;
    const queryParams = [userId, projectId];

    const result = await db.query(query, queryParams);

    return result.rows.length > 0;
};

/**
 * Retrieves the projects a user has volunteered for, soonest first.
 * @param {number} userId - The id of the user.
 * @returns {Array} The projects, each with its organization name.
 */
const getProjectsByVolunteer = async (userId) => {
    const query = `
        SELECT
            p.project_id,
            p.title,
            p.location,
            TO_CHAR(p.project_date, 'FMMonth FMDD, YYYY') AS date,
            o.name AS organization_name
        FROM public.volunteer v
        JOIN public.project p
            ON v.project_id = p.project_id
        JOIN public.organization o
            ON p.organization_id = o.organization_id
        WHERE v.user_id = $1
        ORDER BY p.project_date, p.title
    `;
    const queryParams = [userId];

    const result = await db.query(query, queryParams);

    return result.rows;
};

export {
    addVolunteer,
    removeVolunteer,
    isUserVolunteer,
    getProjectsByVolunteer
};
