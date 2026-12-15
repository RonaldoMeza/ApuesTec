package teams

import (
	"testing"

	"github.com/gin-gonic/gin/binding"
)

// Una etiqueta de validacion mal escrita solo falla en ejecucion (panic), por eso se prueba.
func TestTeamRequestValidation(t *testing.T) {
	valid := CreateTeamRequest{Name: "Peru", Code: "PER", Country: "Peru"}
	if err := binding.Validator.ValidateStruct(valid); err != nil {
		t.Fatalf("valid team rejected: %v", err)
	}
	update := UpdateTeamRequest{Name: "Peru", Code: "PER", Country: "Peru"}
	if err := binding.Validator.ValidateStruct(update); err != nil {
		t.Fatalf("valid update rejected: %v", err)
	}
	invalid := valid
	invalid.Code = "P3R"
	if err := binding.Validator.ValidateStruct(invalid); err == nil {
		t.Fatal("expected a numeric code to be rejected")
	}
}
