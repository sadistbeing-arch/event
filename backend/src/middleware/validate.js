
export const validate = (schemas = {}) => (req, res, next) => {
  try {
    if (schemas.params) {
      req.params = schemas.params.parse(req.params);
    }

    if (schemas.body) {
      req.body = schemas.body.parse(req.body);
    }

    if (schemas.query) {
      res.locals.validatedQuery = schemas.query.parse(req.query);
    }

    next();
  } catch (error) {
    next(error);
  }
};
