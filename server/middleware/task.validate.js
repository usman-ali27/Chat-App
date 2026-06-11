
export const validate = (schema) => (req, res, next) => {
  try {
        schema.parse(req.body);
        next();
    } catch (error) {
        if (error.name === 'ZodError') {
            return res.status(400).json({
                message: "Validation Error",
                errors: error.errors.map(err => ({
                    field: err.path[0],
                    message: err.message
                }))
            });
        }
        next(error);
    }
};