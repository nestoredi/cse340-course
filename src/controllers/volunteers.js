import { getProjectDetails } from '../models/projects.js';
import { addVolunteer, removeVolunteer } from '../models/volunteers.js';

/**
 * Finds the page to return to after signing up or removing.
 * Only two destinations are allowed, so the hidden form field cannot be
 * used to redirect the user to another website.
 */
const getReturnPath = (req, projectId) => {
    return req.body.returnTo === 'dashboard' ? '/dashboard' : `/project/${projectId}`;
};

/**
 * Loads the project from the route parameter, or forwards a 404 error.
 * @returns {Object|null} The project, or null when a 404 was forwarded.
 */
const findProjectOr404 = async (req, next) => {
    const projectId = req.params.projectId;

    // The route parameter must be a whole number
    const project = /^\d+$/.test(projectId)
        ? await getProjectDetails(projectId)
        : null;

    if (!project) {
        const err = new Error('Service Project Not Found');
        err.status = 404;
        next(err);
        return null;
    }

    return project;
};

/**
 * Signs the logged-in user up as a volunteer for a project.
 */
const processVolunteerSignup = async (req, res, next) => {
    const project = await findProjectOr404(req, next);
    if (!project) {
        return;
    }

    const wasAdded = await addVolunteer(req.session.user.user_id, project.project_id);

    if (wasAdded) {
        req.flash('success', `Thank you! You are now volunteering for "${project.title}".`);
    } else {
        req.flash('info', `You are already volunteering for "${project.title}".`);
    }

    res.redirect(getReturnPath(req, project.project_id));
};

/**
 * Removes the logged-in user from a project's volunteers.
 */
const processVolunteerRemoval = async (req, res, next) => {
    const project = await findProjectOr404(req, next);
    if (!project) {
        return;
    }

    const wasRemoved = await removeVolunteer(req.session.user.user_id, project.project_id);

    if (wasRemoved) {
        req.flash('success', `You are no longer volunteering for "${project.title}".`);
    } else {
        req.flash('info', `You were not volunteering for "${project.title}".`);
    }

    res.redirect(getReturnPath(req, project.project_id));
};

export { processVolunteerSignup, processVolunteerRemoval };
