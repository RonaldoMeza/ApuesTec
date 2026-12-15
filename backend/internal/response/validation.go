package response

import (
	"errors"
	"fmt"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
)

// ValidationError traduce los errores de binding a un mensaje legible para el usuario.
func ValidationError(ctx *gin.Context, err error) {
	var fieldErrors validator.ValidationErrors
	if !errors.As(err, &fieldErrors) {
		Error(ctx, http.StatusBadRequest, "VALIDATION_ERROR", "Los datos enviados no tienen un formato valido")
		return
	}

	messages := make([]string, 0, len(fieldErrors))
	for _, fe := range fieldErrors {
		field := strings.ToLower(fe.Field()[:1]) + fe.Field()[1:]
		switch fe.Tag() {
		case "required":
			messages = append(messages, fmt.Sprintf("%s es obligatorio", field))
		case "email":
			messages = append(messages, fmt.Sprintf("%s no es un correo valido", field))
		case "min", "gte":
			messages = append(messages, fmt.Sprintf("%s: el minimo es %s", field, fe.Param()))
		case "max", "lte":
			messages = append(messages, fmt.Sprintf("%s: el maximo es %s", field, fe.Param()))
		default:
			messages = append(messages, fmt.Sprintf("%s no es valido", field))
		}
	}
	Error(ctx, http.StatusBadRequest, "VALIDATION_ERROR", strings.Join(messages, ". "))
}
